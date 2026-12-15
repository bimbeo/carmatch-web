import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { tripDestinations } from '../src/data/tripDestinations.ts';
import { tripPlannerIntro, tripPlannerLink } from '../src/lib/tripLinks.ts';
import { readHandover } from '../src/lib/rentalHandover.ts';
import { dailyEstimate, handoverSummary, toolSchedule } from '../src/lib/scheduledQuote.ts';
import { deTemplateDirectAnswer } from '../server/blog/content-normalize.js';
import { providerForm } from '../server/blog/provider-guide.js';
import vercel from '../vercel.json' with { type: 'json' };

const site = 'https://www.carmatch.vn';
const route = path => vercel.routes.find(r => r.src && !r.continue && !r.has && new RegExp('^' + r.src + '$').test(path));

test('Each itinerary opens its own published page or the planner with its destination preselected', () => {
  const source = readFileSync(new URL('../scripts/generate-static-blog.mjs', import.meta.url), 'utf8');
  const published = new Set([...source.matchAll(/path: '(\/lap-ke-hoach-chuyen-di\/[a-z0-9-]+)'/g)].map(m => m[1]));
  assert.ok(published.size);
  const tips = new Set();
  for (const { slug } of tripDestinations) {
    const oldPath = '/lap-ke-hoach-chuyen-di/' + slug;
    const options = new URLSearchParams('so-nguoi=6&ngay-nhan=2027-05-15&ngay-tra=2027-05-16');
    const link = new URL(tripPlannerLink(slug, options), site);
    assert.equal(link.pathname, published.has(oldPath) ? oldPath : '/lap-ke-hoach-chuyen-di');
    if (published.has(oldPath)) {
      assert.ok(tripPlannerIntro(slug));
      tips.add(tripPlannerIntro(slug));
    }
    assert.equal(link.searchParams.get('diem-den'), slug);
    for (const [key, value] of options) assert.equal(link.searchParams.get(key), value);
    assert.equal(link.hash, '#trip-form');
    for (const path of [oldPath, oldPath + '/']) {
      const rule = route(path);
      if (published.has(oldPath)) {
        assert.notEqual(rule?.status, 301);
        continue;
      }
      assert.equal(rule.status, 301);
      assert.equal(path.replace(new RegExp('^' + rule.src + '$'), rule.headers.Location), site + tripPlannerLink(slug));
    }
  }
  assert.equal(tips.size, published.size);
  assert.notEqual(route('/lap-ke-hoach-chuyen-di/unknown')?.status, 301);
});

test('The incorrect mileage article goes directly to the existing guide', () => {
  const target = '/blog/thue-xe-tu-lai-duoc-di-bao-nhieu-km-moi-ngay';
  const rule = route('/blog/xe-thue-tu-lai-gioi-han-km-va-phi-vuot-km');
  assert.equal(rule.status, 301);
  assert.equal(rule.headers.Location, site + target);
  assert.notEqual(route(target)?.status, 301);
});

test('Cost tools and the provider comparison keep the pickup point, fee, hours and promotion', () => {
  const now = new Date('2026-12-14T10:00:00Z');
  const car = { slug:'vinfast-vf3-2025', available:true, price:600000, kmPerDay:250, kmSurcharge:3000 };
  for (const [hub, direction, fee] of [
    ['noi-bai','pickup',250000], ['noi-bai','return',250000], ['noi-bai','roundtrip',500000],
    ['delivery','return',100000], ['manor','roundtrip',0],
  ]) {
    const params = new URLSearchParams({from:'2027-04-07', to:'2027-04-07',pickupHour:'8',returnHour:'23',
      hub, direction, point:'manor', promo:'TEST', utm_source:'blog', other:'ignore'});
    const handover = readHandover(params);
    const quote = dailyEstimate(car,toolSchedule(params, now),[],now,handover,params);
    assert.equal(quote.cost.delivery,fee);
    const dest = new URL(quote.href,site);
    assert.deepEqual(readHandover(dest.searchParams), handover.direction === 'roundtrip' && fee
      ? {...handover,point:'times-city'} : handover);
    for(const key of ['from','to','pickupHour','returnHour','promo','utm_source']) {
      assert.equal(dest.searchParams.get(key),params.get(key));
    }
    assert.equal(dest.searchParams.has('other'),false);
    if (!fee || direction !== 'roundtrip') assert.match(handoverSummary(handover),/The Manor Central Park/);
    if (hub==='noi-bai') assert.ok(providerForm().includes('value="airport-' + direction + '"'));
  }
});

test('Monthly guide repairs CMS links while retaining manually edited labels and external links', () => {
  const legacy = '/blog/xe-thue-tu-lai-gioi-han-km-va-phi-vuot-km';
  const daily = '/blog/thue-xe-tu-lai-duoc-di-bao-nhieu-km-moi-ngay';
  const markup = '<a href="' + legacy + '">xe thue tu lai gioi han km va phi vuot km</a>';
  const fixed = deTemplateDirectAnswer(markup);
  assert.equal(fixed, '<a href="' + daily + '">Cách tính phí vượt km khi thuê theo ngày</a>');
  assert.equal(deTemplateDirectAnswer(fixed), fixed);
  const custom = '<a class="more" href="' + legacy + '">Xem thêm</a>';
  assert.equal(deTemplateDirectAnswer(custom), custom.replace(legacy, daily));
  const external = markup.replace(legacy, 'https://example.org' + legacy);
  assert.equal(deTemplateDirectAnswer(external), external);
});
