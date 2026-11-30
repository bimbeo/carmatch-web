import assert from 'node:assert/strict';
import test from 'node:test';

import {
  collapsePublicVehicles,
  isAllowedPublicVehicleImageUrl,
  pruneVehicle,
  pruneExternalRefs,
  resolveVehicleImageSource,
} from '../api/vehicles.js';

const vehicleId = '5e55fb77-5c0c-4111-a80f-85fd62a6c15b';
const projectUrl = 'https://example.supabase.co';
const coverUrl = `${projectUrl}/storage/v1/object/public/vehicle-photos/company/${vehicleId}/cover.jpg`;
const galleryUrl = `${projectUrl}/storage/v1/object/public/vehicle-media/company/${vehicleId}/vehicle_photos/one.jpg`;

test('public vehicle payload uses versioned Supabase Storage URLs', () => {
  const refs = pruneExternalRefs({
    coverImageUrl: coverUrl,
    vehiclePhotoUpdatedAt: '2026-08-03T09:27:42.641Z',
    secret_internal_note: 'must not leak',
    mediaFiles: [
      {
        id: 'media-1',
        category: 'vehicle_photos',
        fileUrl: galleryUrl,
        mimeType: 'image/jpeg',
        uploadedAt: '2026-08-03T09:28:08.774Z',
      },
      { id: 'document-1', category: 'registration', fileUrl: 'https://private.example/doc.pdf' },
    ],
  }, '2026-08-03T09:28:08.774Z', projectUrl);

  assert.equal(refs.coverImageUrl, `${coverUrl}?cacheNonce=2026-08-03T09%3A27%3A42.641Z`);
  assert.equal(refs.mediaFiles.length, 1);
  assert.equal(refs.mediaFiles[0].fileUrl, `${galleryUrl}?cacheNonce=2026-08-03T09%3A28%3A08.774Z`);
  assert.equal('secret_internal_note' in refs, false);
});

test('public vehicle image URL falls back to the vehicle update timestamp', () => {
  const refs = pruneExternalRefs(
    { coverImageUrl: coverUrl },
    '2026-08-03T09:28:08.774Z',
    projectUrl,
  );

  assert.match(refs.coverImageUrl, /cacheNonce=2026-08-03T09%3A28%3A08.774Z/);
});

test('public vehicle payload excludes private and external image URLs', () => {
  const refs = pruneExternalRefs({
    coverImageUrl: `${projectUrl}/storage/v1/object/sign/vehicle-photos/private.jpg?token=secret`,
    mediaFiles: [
      { id: 'external', category: 'vehicle_photos', fileUrl: 'https://other.example/cover.jpg' },
      { id: 'gallery', category: 'vehicle_photos', fileUrl: galleryUrl },
    ],
  }, '', projectUrl);

  assert.equal(refs.coverImageUrl, galleryUrl);
  assert.deepEqual(refs.mediaFiles.map((file) => file.fileUrl), [galleryUrl]);
});

test('public vehicle payload exposes the customer monthly price without leaking owner settlement cost', () => {
  const payload = pruneVehicle({
    id: vehicleId,
    daily_base_price: 1_000_000,
    monthly_price: 12_500_000,
    monthly_sale_price: 18_000_000,
  });

  assert.equal(payload.monthly_sale_price, 18_000_000);
  assert.equal('monthly_price' in payload, false);
});

test('vehicle image source resolves cover and selected gallery media', () => {
  const refs = {
    coverImageUrl: coverUrl,
    mediaFiles: [
      { id: 'media-1', category: 'vehicle_photos', fileUrl: galleryUrl, mimeType: 'image/jpeg' },
    ],
  };

  assert.equal(resolveVehicleImageSource(refs), coverUrl);
  assert.equal(resolveVehicleImageSource(refs, 'media-1'), galleryUrl);
  assert.equal(resolveVehicleImageSource(refs, 'missing'), '');
});

test('vehicle image links only accept public image buckets from configured Supabase project', () => {
  assert.equal(isAllowedPublicVehicleImageUrl(coverUrl, projectUrl), true);
  assert.equal(isAllowedPublicVehicleImageUrl(galleryUrl, projectUrl), true);
  assert.equal(
    isAllowedPublicVehicleImageUrl(`${projectUrl}/storage/v1/object/sign/vehicle-photos/private.jpg`, projectUrl),
    false,
  );
  assert.equal(
    isAllowedPublicVehicleImageUrl('https://attacker.example/storage/v1/object/public/vehicle-photos/a.jpg', projectUrl),
    false,
  );
  assert.equal(isAllowedPublicVehicleImageUrl('javascript:alert(1)', projectUrl), false);
});

test('legacy vehicle image requests redirect without downloading an image in the function', async (t) => {
  const env = {
    VITE_SUPABASE_URL: projectUrl,
    SUPABASE_SERVICE_ROLE_KEY: 'test-service-role',
  };
  for (const [key, value] of Object.entries(env)) {
    const original = process.env[key];
    process.env[key] = value;
    t.after(() => {
      if (original === undefined) delete process.env[key];
      else process.env[key] = original;
    });
  }

  let vehicle = {
    published: true,
    seo_indexable: false,
    updated_at: '2026-08-03T09:28:08.774Z',
    external_refs: {
      coverImageUrl: coverUrl,
      mediaFiles: [{ id: 'media-1', category: 'vehicle_photos', fileUrl: galleryUrl }],
    },
  };
  const fetchMock = t.mock.method(globalThis, 'fetch', async (input) => {
    const url = new URL(input);
    assert.equal(url.origin, projectUrl);
    assert.equal(url.pathname, '/rest/v1/vehicles');
    assert.equal(url.searchParams.get('id'), `eq.${vehicleId}`);
    return Response.json([vehicle]);
  });
  const { default: handler } = await import('../api/vehicles.js?legacy-image-test');

  async function request(method, query = { vehicleId }) {
    const response = {
      headers: new Map(),
      status(code) { this.statusCode = code; return this; },
      setHeader(key, value) { this.headers.set(key, value); },
      json(body) { this.body = body; return this; },
      end(body) { this.body = body; return this; },
    };
    await handler({ method, query }, response);
    return response;
  }

  const cover = await request('GET');
  assert.equal(cover.statusCode, 307);
  assert.equal(cover.headers.get('Location'), `${coverUrl}?cacheNonce=2026-08-03T09%3A28%3A08.774Z`);
  assert.match(cover.headers.get('Cache-Control'), /s-maxage=3600/);
  assert.equal(cover.body, undefined);

  const gallery = await request('HEAD', { vehicleId, mediaId: 'media-1' });
  assert.equal(gallery.statusCode, 307);
  assert.equal(new URL(gallery.headers.get('Location')).pathname, new URL(galleryUrl).pathname);
  assert.equal(gallery.body, undefined);
  assert.equal((await request('POST')).statusCode, 405);

  vehicle = { ...vehicle, published: false };
  assert.equal((await request('GET')).statusCode, 404);
  vehicle = { ...vehicle, published: true, external_refs: { coverImageUrl: 'https://other.example/cover.jpg' } };
  const external = await request('GET');
  assert.equal(external.statusCode, 404);
  assert.equal(external.headers.has('Location'), false);
  assert.equal(fetchMock.mock.callCount(), 4);
});

test('public catalog collapses physical inventory into one stable SEO model page', () => {
  const vehicles = collapsePublicVehicles([
    {
      id: 'hidden-row',
      display_name: 'Toyota Raize 2023',
      seo_slug: 'toyota-raize-2023',
      status: 'inactive',
      published: false,
      daily_base_price: 650000,
      external_refs: { coverImageUrl: coverUrl },
    },
    {
      id: 'bookable-row',
      display_name: 'Toyota Raize 2023 màu đỏ',
      seo_slug: 'toyota-raize-2023',
      status: 'available',
      published: true,
      daily_base_price: 700000,
      external_refs: {},
    },
  ]);

  assert.equal(vehicles.length, 1);
  assert.equal(vehicles[0].slug, 'toyota-raize-2023');
  assert.equal(vehicles[0].id, 'bookable-row');
  assert.equal(vehicles[0].inventory_count, 2);
  assert.equal(vehicles[0].available_inventory_count, 1);
});

test('archived SEO vehicles keep aliases and a non-bookable public payload', () => {
  const [vehicle] = collapsePublicVehicles([
    {
      id: 'archived-row',
      display_name: 'VinFast VF7 Plus 2025',
      seo_slug: 'vinfast-vf7-plus-2025',
      seo_slug_aliases: ['vinfast-vf7-plus-2025-30k-67822'],
      status: 'retired',
      published: false,
      seo_indexable: true,
      daily_base_price: 1_400_000,
      external_refs: { coverImageUrl: coverUrl },
    },
  ]);
  const payload = pruneVehicle(vehicle);

  assert.equal(payload.slug, 'vinfast-vf7-plus-2025');
  assert.deepEqual(payload.slugAliases, ['vinfast-vf7-plus-2025-30k-67822']);
  assert.equal(payload.status, 'retired');
  assert.equal(payload.published, false);
  assert.equal(payload.available_inventory_count, 0);
});
