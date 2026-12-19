import test from 'node:test';
import assert from 'node:assert/strict';
import { indexPhotos, tripPhoto } from '../src/app/account/tripPhotos.ts';

const car = (id, make, model, variant = '') => ({
  id,
  published: true,
  thumbnailCoverUrl: '/generated/vehicle-covers/' + id + '.webp',
  vehicle_models: { make, model, variant },
});
const fadil = car('fadil', 'VinFast', 'Fadil');
const fleet = indexPhotos([
  fadil,
  car('vf8', 'VinFast', 'VF8', 'Eco'),
  car('vf8b', 'VinFast', 'VF8', 'Plus'),
]);

test('prioritize the assigned vehicle over another car with the same name and recover from failures', () => {
  const trip = { vehicle: 'VF8', vehicleId: 'vf8b', image: 'https://example.test/exact.jpg' };
  const failed = new Set();
  for (const [src, sameModel] of [
    ['/generated/vehicle-covers/vf8b-thumb-320.webp', false],
    ['/generated/vehicle-covers/vf8b.webp', false],
    [trip.image, false],
    ['/generated/vehicle-covers/vf8-thumb-320.webp', true],
    ['/generated/vehicle-covers/vf8.webp', true],
  ]) {
    assert.deepEqual(tripPhoto(trip, fleet, failed), { src, sameModel });
    failed.add(src);
  }
  assert.equal(tripPhoto(trip, fleet, failed), null);
  assert.equal(tripPhoto(trip, undefined, new Set()).src, trip.image);
});

test('match old bookings by full normalized model, never a substring or a different variant', () => {
  for (const vehicle of ['Fadil', ' VINFAST FaDil ', 'VinFast VF 8 Plus', 'VF-8 Eco']) {
    assert.equal(tripPhoto({ vehicle }, fleet, new Set()).sameModel, true);
  }
  for (const vehicle of [null, '', 'Kona', 'Mazda CX-5', 'Lux A', 'VF8S', 'VF8 or similar', 'Fadil 2025']) {
    assert.equal(tripPhoto({ vehicle }, fleet, new Set()), null);
  }
});

test('reject ambiguous names, private cars and mismatched or remote catalog images', () => {
  const ambiguous = indexPhotos([fadil, car('other', 'Other', 'Fadil')]);
  assert.equal(tripPhoto({ vehicle: 'Fadil' }, ambiguous, new Set()), null);
  for (const overrides of [
    { published: false },
    { thumbnailCoverUrl: 'https://example.test/a.webp' },
    { thumbnailCoverUrl: '/generated/vehicle-covers/wrong.webp' },
    { id: '..', thumbnailCoverUrl: '/generated/vehicle-covers/...webp' },
  ]) {
    const catalog = indexPhotos([{ ...fadil, ...overrides }]);
    assert.equal(tripPhoto({ vehicle: 'Fadil', vehicleId: 'fadil' }, catalog, new Set()), null);
  }
});

test('share one public catalog request across trips and back off when offline', async t => {
  const { fleetPhotos } = await import('../src/app/account/tripPhotos.ts');
  let now = 100;
  t.mock.method(Date, 'now', () => now);
  const request = t.mock.method(globalThis, 'fetch', async (path, options) => {
    assert.equal(path, '/data/vehicles.json');
    assert.equal(options.credentials, 'omit');
    return now === 100 ? { ok: false } : { ok: true, json: async () => [fadil] };
  });
  await Promise.all([fleetPhotos(), fleetPhotos()]);
  assert.equal((await fleetPhotos()).byId.size, 0);
  assert.equal(request.mock.callCount(), 1);
  now += 60_001;
  assert.equal((await fleetPhotos()).byId.size, 1);
  await fleetPhotos();
  assert.equal(request.mock.callCount(), 2);
});

test('rebook by exact published ID or unique model, never guess the year or use an arbitrary link', async () => {
  const { rentalCar } = await import('../src/app/account/tripPhotos.ts');
  const selections = indexPhotos([
    { ...fadil, slug:'vinfast-fadil-2021',display_name:'VinFast Fadil 2021' },
    ...['2024','2025'].map(year=>({...car(year,'VinFast','VF3'),slug:'vf3-'+year,display_name:'VinFast VF3 '+year})),
    { ...car('hidden','A','B'),slug:'car-b',published:false },
    { ...car('external','A','C'),slug:'//other.domain' }
  ]);
  assert.equal(rentalCar({vehicle:'Fadil'},selections).path,'/xe/vinfast-fadil-2021');
  assert.equal(rentalCar({vehicle:'VF3'},selections),null);
  assert.equal(rentalCar({vehicle:'VF3',vehicleId:'2025'},selections).path,'/xe/vf3-2025');
  assert.equal(rentalCar({vehicle:'VinFast VF 3 2024'},selections).path,'/xe/vf3-2024');
  assert.equal(selections.vehicles.size,3);
});

test('never resolve a vehicle by manufacturer or variant alone when model is missing',async()=>{
 const {rentalCar}=await import('../src/app/account/tripPhotos.ts')
 const catalog=indexPhotos([{...car('a','VinFast','','Plus'),slug:'vinfast-vf3',display_name:'VinFast VF3'}])
 for (const vehicle of ['Plus','VinFast','VinFast Plus']) assert.equal(rentalCar({vehicle},catalog),null)
})
