import assert from 'node:assert/strict';
import test from 'node:test';
import { JSDOM } from 'jsdom';
import { localRentalAreas } from '../src/data/localRentalAreas.ts';
import { meetingProfiles, initialHandover } from '../src/data/localMeeting.ts';
import { geoPriorityPages } from '../src/data/geoKnowledge.ts';
import { handoverCost, readHandover } from '../src/lib/rentalHandover.ts';
import { hotelPosts } from '../scripts/hotel-post.mjs';
import { renderPriceGuideSchedule } from '../server/blog/article-presentation.js';
import { renderBlogHub } from '../server/blog/hub.js';
import { applyBlogCover } from '../server/blog/cover-art.js';
import { mountFamilyGuide } from '../src/lib/blogFamily.js';
import { planCost } from '../src/lib/rentalPlanner.ts';
import { fmtVND, estimateDeposit } from '../src/lib/rentalPricing.ts';

const site = 'https://www.carmatch.vn';
const [post] = hotelPosts(site);
const articlePath = '/blog/' + post.slug.current;

test('local delivery enriches existing routes and makes the hotel guide discoverable', () => {
  for (const [slug, profile] of Object.entries(meetingProfiles)) {
    const area = localRentalAreas.find(a => a.slug === slug);
    assert.ok(area.description.length <= 160);
    assert.ok(geoPriorityPages.some(page => page.path === area.path));
    assert.ok(profile.zones.length >= 3);
    assert.equal(new Set(profile.zones.map(zone => zone.name)).size, profile.zones.length);
    for (const zone of profile.zones) assert.ok(zone.hint.length > 50);
    const initial = initialHandover(profile);
    if (slug === 'vinhomes-ocean-park') {
      assert.equal(initial.point, 'ocean-park');
      assert.equal(handoverCost(initial), 0);
      assert.match(area.heroAnswer, /100.000đ mỗi chiều, 200.000đ/);
      assert.match(profile.zones[1].name, /The Empire/);
      assert.match(profile.zones[2].name, /The Crown/);
    } else {
      assert.equal(initial.direction, 'pickup');
      assert.equal(handoverCost(initial), 100000);
    }
    assert.deepEqual(initialHandover(profile, new URLSearchParams('hub=bad')), initial);
    assert.deepEqual(initialHandover(profile, new URLSearchParams('hub=delivery&direction=return&point=manor')),
      { mode:'delivery', direction:'return', point:'manor' });
  }
  for (const slug of ['hoan-kiem', 'tay-ho']) {
    assert.ok(localRentalAreas.find(a => a.slug === slug).relatedLinks.some(link => link.href === articlePath));
  }
  assert.ok(geoPriorityPages.some(page => page.path === articlePath));
  assert.equal(post.canonicalUrl, site + articlePath);
  assert.ok(post.seoDescription.length <= 160);
  assert.match(post.bodyHtml, /lễ tân/);
  assert.match(post.bodyHtml, /thue-xe-tu-lai-hoan-kiem/);
  assert.equal(applyBlogCover(post, site).editorialCover.file, 'so-tay-khach-san');
  const hub = JSDOM.fragment(renderBlogHub([post], {formatDate: d => d}));
  assert.ok(hub.querySelector('[data-topics~="nhan-tra"] a[href="' + articlePath + '"]'));
});

test('one-way handover charges once, alongside date surcharges and deposit', () => {
  const schedule = {pickupDate:'2030-03-05', returnDate:'2030-03-05', pickupHour:8, returnHour:20};
  const rules = [{id:'h', name:'Test', start_date:'2030-03-05', end_date:'2030-03-05', adjustment_type:'fixed', adjustment_value:50000}];
  for (const direction of ['pickup', 'return', 'roundtrip']) {
    const cost = planCost({price:800000}, schedule, {mode:'delivery', direction, point:'ocean-park'}, rules);
    assert.equal(cost.delivery, direction === 'roundtrip' ? 200000 : 100000);
    assert.equal(cost.holiday, 50000);
    assert.equal(cost.total, 850000 + cost.delivery);
    assert.equal(cost.deposit, estimateDeposit(cost.total));
  }
});

test('hotel guide keeps total, deposit, dates and handover consistent on both paths', async t => {
  const cars = [
    {slug:'vinfast-vf5-2024', published:true, daily_base_price:800000},
    {slug:'mitsubishi-xpander-2023', published:true, daily_base_price:1000000},
  ];
  t.mock.method(globalThis, 'fetch', async url => ({
    ok:true, json:async () => url === '/data/vehicles.json' ? cars : {rules:[]},
  }));
  const {window} = new JSDOM(renderPriceGuideSchedule(post), {url:post.canonicalUrl});
  t.after(() => window.close());
  const guide = window.document.querySelector('#lich-thue');
  const form = guide.querySelector('form');
  mountFamilyGuide(guide, form);
  await new Promise(resolve => setImmediate(resolve));
  const edit = (key, value) => {
    form.elements.namedItem(key).value = value;
    form.dispatchEvent(new window.Event('input', {bubbles:true}));
  };
  edit('from','2030-03-05');
  edit('to','2030-03-05');
  edit('point','manor');
  for (const car of cars) {
    edit('car', car.slug);
    for (const [choice,fee] of [['pickup',100000],['return',100000],['roundtrip',200000],['self',0]]) {
      edit('handover',choice);
      const total = car.daily_base_price + fee;
      assert.equal(form.querySelector('label:has(:checked) strong').textContent,fmtVND(total));
      assert.ok(form.querySelector('output').value.includes(fmtVND(estimateDeposit(total))));
      assert.equal(form.elements.point.closest('label').hidden,choice === 'roundtrip');
      for (const a of form.querySelectorAll('.family-book, [data-other]:not([hidden])')) {
        const {searchParams:params} = new URL(a.href);
        assert.equal(params.get('from'),'2030-03-05');
        assert.equal(params.get('to'),'2030-03-05');
        assert.equal(handoverCost(readHandover(params)),fee);
        assert.equal(params.get('direction'),choice === 'self' ? null : choice);
        assert.equal(params.get('point'),fee === 100000 ? 'manor' : null);
        assert.equal(params.get('hub'),choice === 'self' ? 'manor' : 'delivery');
      }
    }
  }
  edit('returnHour','9');
  assert.ok(form.querySelector('.family-book').hidden);
  assert.ok(form.querySelector('[data-compare]').hidden);
  assert.ok(!guide.querySelector('[data-fallback]').hidden);
});
