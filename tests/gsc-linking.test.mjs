import test from 'node:test';
import assert from 'node:assert/strict';
import { articleReadingGuide } from '../server/blog/article-presentation.js';
import { collapsePublicVehicles, pruneVehicle } from '../api/vehicles.js';
import { publicVfVehicle, vfRental, vfRentalFromRow } from '../src/data/vinfastRental.mjs';

test('Blog guides follow the relevant answer and respect existing CMS links', () => {
  const slug = 'vf5-co-phu-hop-di-tinh-khong';
  const section = '<h2 id="family">Gia đình năm người có nên thuê VF5 đi tỉnh?</h2><p>Kiểm tra hành lý.</p>';
  const body = section + '<h2>Đi xa</h2>';
  const { html, related } = articleReadingGuide(slug, body);
  assert.ok(html.startsWith(section + '<p><a href="/blog/vinfast-vf5-hay-toyota-innova-di-du-lich"'));
  assert.equal(related, undefined);
  assert.deepEqual(articleReadingGuide(slug, html), { html });
  assert.deepEqual(articleReadingGuide('other', body), { html: body });
  assert.equal(articleReadingGuide(slug, '<p>Nội dung đã thay đổi</p>').related.href,
    '/blog/vinfast-vf5-hay-toyota-innova-di-du-lich');
  assert.equal(articleReadingGuide('vf3-vf5-hay-vf6-phu-hop-di-pho').related.href,
    '/blog/thue-vinfast-fadil-di-pho-ha-noi');
});

test('The API and static fleet agree on VF5 fuel without changing the source or other cars', () => {
  const row = {
    slug: 'vinfast-vf5-plus', display_name: 'Vinfast VF5 Plus', color: 'Trắng',
    model_year: 2025, daily_base_price: 800000, km_per_day: 250,
    vehicle_models: { make: 'Vinfast', model: 'VF5', seats: 5, fuel_type: 'gasoline' },
  };
  const api = pruneVehicle(row);
  assert.equal(api.vehicle_models.fuel_type, 'Điện');
  assert.equal(row.vehicle_models.fuel_type, 'gasoline');
  assert.equal(api.slug, row.slug);
  const meta = vfRentalFromRow(publicVfVehicle(row));
  assert.deepEqual(vfRentalFromRow(api), meta);
  assert.deepEqual(vfRental({ name: 'VinFast VF5 Plus', color: 'Trắng', price: 800000,
    kmPerDay: 250, seats: 5, model_year: 2025 }), meta);
  assert.match(meta.description, /800\.000đ\/ngày.*250 km\/ngày/);
  assert.doesNotMatch(meta.description, /giá tháng|gasoline/);
  const other = { vehicle_models: { make: 'VinFast', model: 'Fadil', fuel_type: 'gasoline' } };
  assert.equal(publicVfVehicle(other), other);
  assert.equal(vfRental({ name: 'VinFast VF30' }), null);
});

test('VF3 and VF8 shared URLs select the same bookable car regardless of input order', () => {
  const active = { status: 'available', published: true, daily_base_price: 600000, seo_slug: 'vinfast-vf3-2024' };
  const blue = { ...active, id: 'blue', model_year: 2024 };
  const pink = { ...active, id: 'pink', model_year: 2025 };
  const eco = { ...active, id: 'eco', seo_slug: 'vinfast-vf8', daily_base_price: 1300000 };
  const plus = { ...eco, id: 'plus', daily_base_price: 1400000 };
  for (const rows of [[pink, blue, plus, eco], [blue, pink, eco, plus]]) {
    assert.deepEqual(collapsePublicVehicles(rows).map(v => v.id), ['blue', 'eco']);
  }
  assert.equal(collapsePublicVehicles([pink, { ...blue, published: false }])[0].id, 'pink');
  const grey = { display_name: 'Vinfast VF3 2025', model_year: 2026, color: 'Xám', vehicle_models: { make: 'Vinfast', model: 'VF3' } };
  assert.equal(pruneVehicle(grey).model_year, 2025);
  assert.equal(pruneVehicle({ ...grey, color: 'Hồng' }).model_year, 2026);
});

test('Same-price variants are distinguishable and conflicting years do not enter metadata', () => {
  const base = { name: 'VinFast VF8', model_year: 2024, price: 1300000 };
  const eco = vfRental({ ...base, variant: 'Eco', color: 'Trắng' });
  const plus = vfRental({ ...base, variant: 'Plus', color: 'Xám' });
  assert.notEqual(eco.title, plus.title);
  assert.match(eco.title, /VF8 Eco 2024 trắng/);
  assert.match(plus.title, /VF8 Plus 2024 xám/);
  const vf3 = vfRental({ name: 'VinFast VF3 2025', model_year: 2026, color: 'Xám' });
  assert.doesNotMatch(vf3.title + vf3.description, /2025|2026|0đ/);
  assert.equal(publicVfVehicle({ vehicle_models: { make: 'VinFast', model: 'VF 3' } }).vehicle_models.seats, 4);
});
