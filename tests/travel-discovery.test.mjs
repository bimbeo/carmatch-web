import test from 'node:test';
import { calculateRentalDays } from '../src/lib/tripFinder.ts';
import { renderPriceGuideSchedule } from '../server/blog/article-presentation.js';
import assert from 'node:assert/strict';
import { publicCollection, publicDestination, relatedTravelCollections } from '../src/data/publicTravel.ts';
import { tripDestinations } from '../src/data/tripDestinations.ts';
import { travelCollections } from '../src/data/travelCollections.ts';
import { travelQuoteLinks, provinceQuotePreset } from '../src/lib/tripLinks.ts';

test('published edits and custom route estimates take precedence over seed copy', () => {
  const item = { ...tripDestinations.find(x => x.slug === 'cat-ba'), distanceKm: 182,
    notes: ['Nội dung do biên tập viên cập nhật.', 'Phù hợp lead nhóm bạn thuê xe 7 chỗ.'] };
  const cleaned = publicDestination(item);
  assert.equal(cleaned.distanceKm, 182);
  assert.equal(cleaned.notes[0], item.notes[0]);
  assert.match(cleaned.notes[1], /qua phà/);
  assert.deepEqual(publicDestination(cleaned), cleaned);
  assert.equal(tripDestinations.find(x => x.slug === 'ha-long').distanceKm, 190);
  assert.doesNotMatch(tripDestinations.flatMap(x => x.notes).join(' '), /lead|SEO|collection/);
});

test('the day-trip page puts leisure destinations first and preserves CMS choices', () => {
  const original = travelCollections.find(x => x.slug === 'di-trong-ngay');
  const live = { ...original, destinationSlugs: ['noi-bai', 'soc-son', 'ba-vi'], description: 'Lịch riêng' };
  assert.deepEqual(publicCollection(live).destinationSlugs, ['soc-son', 'ba-vi', 'noi-bai']);
  assert.equal(publicCollection(live).description, 'Lịch riêng');
  assert.deepEqual(publicCollection(original), original);
});

test('province quote preserves the trip schedule without sending contact details or assuming a flight time', () => {
  const schedule = { pickupDate: '2098-07-01', returnDate: '2098-07-02', travelers: 5, phone: 'private' };
  const [driver, airport] = travelQuoteLinks('ninh-binh', schedule);
  const url = new URL(driver.href, 'https://www.carmatch.vn');
  assert.equal(url.pathname, '/xe-co-tai-xe-ha-noi-di-tinh');
  assert.equal(url.hash, '#dat-xe');
  assert.ok(!url.search.includes('private'));
  assert.deepEqual(provinceQuotePreset(url.searchParams), { destination: 'Ninh Bình', date: '2098-07-01', backDate: '2098-07-02', count: '5' });
  assert.equal(airport.href, '/xe-noi-bai-ninh-binh#dat-xe');
  assert.ok(travelQuoteLinks('ha-long').some(l => l.href === '/xe-noi-bai-ha-long#dat-xe'));
  assert.equal(travelQuoteLinks('noi-bai').length, 4);
  assert.deepEqual(travelQuoteLinks('custom'), []);
  assert.deepEqual(travelQuoteLinks('tam-dao'), []);
});

test('ignore unrecognised, duplicate, expired or malformed itinerary fields', () => {
  const input = 'source=trip&diem-den=ha-long&ngay-nhan=2027-02-10&ngay-tra=2027-02-10&so-nguoi=4';
  const preset = s => provinceQuotePreset(new URLSearchParams(s), '2027-02-01');
  assert.equal(preset(input).destination, 'Hạ Long');
  for (const bad of [input + '&so-nguoi=3', input.replace('=4', '=0'), input.replace('=4', '=9'),
    input.replace('=trip', '=blog'), input.replace('ha-long', 'custom'), input.replace('02-10', '02-31'),
    input.replace('02-10', '01-31'), input.replace('02-10', '02-11')]) assert.equal(preset(bad), null);
});

test('morning pickup and evening return cover all travel days, including overnight stays', () => {
  assert.equal(calculateRentalDays('2027-06-11', '2027-06-11'), 1);
  assert.equal(calculateRentalDays('2027-06-11', '2027-06-12'), 2);
  assert.equal(calculateRentalDays('2027-06-11', '2027-06-13'), 3);
  assert.equal(calculateRentalDays('2027-02-28', '2027-03-01'), 2);
});

test('route articles keep their calculators and link to the corresponding trip budget', () => {
  for (const [current, route] of [
    ['chi-phi-thue-xe-tu-lai-di-cat-ba', 'cat-ba'],
    ['di-thung-nai-bang-o-to-tu-lai', 'hoa-binh'],
  ]) {
    const slug = { current };
    const html = renderPriceGuideSchedule({ slug });
    assert.match(html, /<cm-trip-guide/);
    assert.ok(html.includes(`href="/lap-ke-hoach-chuyen-di/${route}"`));
    assert.equal(renderPriceGuideSchedule({ slug, ctaEnabled: false }), '');
  }
});

test('related travel topics rank shared routes ahead of CMS order and broad lists', () => {
  const topic = (slug, ...destinationSlugs) => ({ ...travelCollections[0], slug, destinationSlugs });
  const day = topic('day', 'ba-vi', 'soc-son');
  const food = topic('food', 'soc-son', 'ba-vi');
  const options = Object.freeze([
    topic('sea', 'cat-ba'), day, topic('city'), topic('broad', 'ba-vi', 'mai-chau', 'sapa'),
    topic('west', 'ba-vi'), food, food, topic('mountain', 'tam-dao'),
  ]);
  const related = relatedTravelCollections(day, options);
  assert.deepEqual(related.map(x => x.slug), ['food', 'west', 'broad', 'sea']);
  assert.equal(related[0], food);
  assert.deepEqual(relatedTravelCollections(day, [day]), []);
  assert.deepEqual(relatedTravelCollections(topic('custom'), [day, food]), [day, food]);
});
