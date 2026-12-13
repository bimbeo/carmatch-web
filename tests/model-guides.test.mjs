import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { modelPosts, refreshJ7Comparison } from '../scripts/model-posts.mjs';
import { applyBlogCover } from '../server/blog/cover-art.js';
import { renderBlogHub } from '../server/blog/hub.js';
import { renderPriceGuideSchedule } from '../server/blog/article-presentation.js';
import { familyGuides } from '../server/blog/family-form.js';
import { mountFamilyGuide } from '../src/lib/blogFamily.js';
import { calculateRentalAmount } from '../api/bookings.js';
import { estimateDeposit, fmtVND } from '../src/lib/rentalPricing.ts';

const domain = 'https://www.carmatch.vn';
const posts = modelPosts(domain);
const fleet = [
  ['mitsubishi-xpander-2023', 1000000], ['kia-carnival', 2000000], ['toyota-raize-2022', 900000],
  ['hyundai-creta-2025', 1000000], ['mazda-3-2018', 800000], ['vinfast-fadil-2021', 600000],
  ['jaecoo-j7-2025', 1200000], ['vinfast-vf7s-2025', 1200000],
  ['vinfast-vf3-2025', 600000], ['vinfast-vf5-2024', 800000],
].map(([slug, daily_base_price]) => ({ slug, daily_base_price, published: true, km_per_day: 300, km_surcharge: 3000 }));

test('seven distinct model articles have discoverable text, vehicle links, images, and working CTAs', () => {
  const hub = JSDOM.fragment(renderBlogHub(posts, { formatDate: value => value }));
  assert.equal(posts.length, 7);
  assert.equal(new Set(posts.map(post => applyBlogCover(post, domain).editorialCover.file)).size, 7);
  for (const post of posts) {
    const path = '/blog/' + post.slug.current;
    const body = JSDOM.fragment(post.bodyHtml);
    const primary = familyGuides[post.slug.current].cars[0][0];
    assert.ok(body.querySelector('a[href="/xe/' + primary + '"]'));
    assert.ok(hub.querySelector('[data-topics~="chon-xe"] a[href="' + path + '"]'));
    assert.equal(post.canonicalUrl, domain + path);
    assert.ok(post.seoDescription.length <= 160);
    assert.doesNotMatch(post.bodyHtml, /{{|Câu trả lời ngắn|CarMatch/);
    assert.equal(post.ctaPrimaryUrl, '#lich-thue');
    assert.match(renderPriceGuideSchedule(post), /data-fallback href="\/xe"/);
    assert.equal(renderPriceGuideSchedule({ ...post, ctaEnabled: false }), '');
  }
});

test('J7 editorial update leaves later CMS revisions alone', () => {
  const cms = {slug: {current: 'jaecoo-j7-hay-vf7-di-tinh'}, bodyHtml: 'J7 tạm ngừng có nên giữ bài so sánh không?'};
  const revised = refreshJ7Comparison(cms);
  assert.match(revised.bodyHtml, /thue-jaecoo-j7-xang-di-tinh/);
  assert.doesNotMatch(revised.bodyHtml, /tạm ngừng/);
  assert.equal(refreshJ7Comparison(revised), revised);
  assert.equal(refreshJ7Comparison({...cms, bodyHtml: 'Cập nhật mới'}).bodyHtml, 'Cập nhật mới');
});

async function load(t, slug, rows = fleet) {
  t.mock.method(globalThis, 'fetch', async url => ({
    ok: !url.startsWith('/data/') || rows !== null, json: async () => url.startsWith('/data/') ? rows : {rules: []},
  }));
  const { window } = new JSDOM(renderPriceGuideSchedule({slug:{current:slug}}), {url:domain});
  t.after(() => window.close());
  const guide = window.document.querySelector('#lich-thue');
  const form = guide.querySelector('form');
  mountFamilyGuide(guide, form);
  await new Promise(resolve => setImmediate(resolve));
  const edit = (key, value) => {
    const field = typeof key === 'number' ? form.querySelectorAll('details input')[key] : form.elements.namedItem(key);
    field.value = value;
    (typeof key === 'number' ? field : form).dispatchEvent(new window.Event('input', {bubbles: true}));
  };
  const panel = form.querySelector('[data-example]');
  if (panel) panel.open = true;
  edit('from', '2030-03-04'); edit('to','2030-03-04');
  return {form, edit, book: form.querySelector('.family-book'), result: form.querySelector('[data-result]')};
}

for (const slug of [...posts.map(p => p.slug.current), 'jaecoo-j7-hay-vf7-di-tinh']) {
  test(slug + ' keeps hours, selection and server quote for both paths', async t => {
    const {form, edit, book} = await load(t, slug);
    edit('to','2030-03-05'); edit('pickupHour','19'); edit('returnHour','10');
    for (const [id] of familyGuides[slug].cars) {
      edit('car',id);
      const amount = calculateRentalAmount('2030-03-04', 19, '2030-03-05', 10, fleet.find(r => r.slug === id).daily_base_price);
      assert.equal(form.querySelector('input:checked').closest('label').querySelector('strong').textContent, fmtVND(amount));
      assert.ok(form.querySelector('output').value.includes(fmtVND(estimateDeposit(amount))));
      assert.equal(new URL(book.href).pathname, '/xe/' + id);
      assert.equal(new URL(book.href).search, '?from=2030-03-04&to=2030-03-05&pickupHour=19&returnHour=10');
      assert.equal(new URL(book.href).hash, '#booking');
      for (const link of form.querySelectorAll('[data-other]:not([hidden])')) {
        const q = new URL(link.href).searchParams;
        assert.equal(q.get('car'),id);
        assert.equal(q.get('other'),link.dataset.other);
        for (const [k,v] of new URL(book.href).searchParams) assert.equal(q.get(k),v);
      }
    }
  });
}

test('two bags are measured without promising an exact vehicle fit', async t => {
  const {edit, result} = await load(t,'xpander-cho-duoc-bao-nhieu-vali');
  const layout = result.parentElement.querySelector('.bag-layout');
  assert.match(layout.textContent,/100 × 75 cm.*150 × 50 cm/);
  assert.match(result.textContent,/30 cm.*đo cốp/);
  edit(0,55);edit(1,35);edit(2,23);
  assert.match(layout.textContent,/70 × 55 cm/);
  assert.match(result.textContent,/23 cm/);
  edit(2,-1);
  assert.equal(layout.hidden,true);
});

test('fuel and excess appear separately from booking and the estimate follows the right comparison car', async t => {
  const {form, edit, result, book} = await load(t,'thue-jaecoo-j7-xang-di-tinh');
  assert.match(result.textContent,/635.800đ.*120.000đ.*1.955.800đ/);
  assert.equal(new URL(book.href).searchParams.has('rate'),false);
  const query = () => new URL(form.querySelector('[data-other]:not([hidden])').href).searchParams;
  assert.equal(query().get('km'),'340');
  assert.equal(query().get('rate'),'1870');
  edit(1,7.5);
  form.querySelector('details').open = false;
  edit('returnHour','20');
  assert.equal(query().get('rate'),'1650');
  edit(0,'');
  assert.equal(query().has('rate'),false);
  assert.doesNotMatch(result.textContent,/NaN|đ\)/);
});

test('Creta can be paused without replacing the model or dropping dates', async t => {
  const {edit, form, book} = await load(t,'thue-hyundai-creta-cuoi-tuan-di-tinh',fleet.filter(v => !v.slug.includes('creta')));
  assert.equal(book.hidden,true);
  assert.match(form.querySelector('output').value,/Creta.*chưa có giá/);
  assert.equal(new URL(form.parentElement.querySelector('[data-fallback]').href).searchParams.get('from'),'2030-03-04');
  edit('car','toyota-raize-2022');
  assert.equal(book.hidden,false);
  assert.match(book.href,/toyota-raize-2022/);
  assert.equal(form.querySelector('[data-other="hyundai-creta-2025"]').hidden,true);
});

test('missing vehicle feed leaves only the dated fleet link and independent luggage tool', async t => {
  const {form,book,result} = await load(t,'toyota-raize-di-tinh-4-nguoi',null);
  assert.equal(book.hidden,true);
  assert.equal(form.querySelector('[data-compare]').hidden,true);
  const fallback = form.parentElement.querySelector('[data-fallback]');
  assert.equal(fallback.hidden,false);
  assert.equal(new URL(fallback.href).searchParams.get('from'),'2030-03-04');
  assert.match(result.textContent,/23 cm/);
});

test('battery estimate switches from estimated reserve to required charge and rejects invalid inputs', async t => {
  const {edit,result} = await load(t,'thue-vf3-hay-vf5-di-tinh-gan');
  assert.match(result.textContent,/30%/);
  edit(0,150);
  assert.match(result.textContent,/nạp thêm khoảng 15/);
  edit(1,110);
  assert.doesNotMatch(result.textContent,/nạp thêm/);
});
