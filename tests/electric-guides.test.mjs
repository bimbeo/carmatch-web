import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { electricPosts } from '../scripts/electric-posts.mjs';
import { refreshElectricPost, electricSummary } from '../server/blog/electric-revisions.js';
import { applyBlogCover } from '../server/blog/cover-art.js';
import { renderBlogHub } from '../server/blog/hub.js';
import { renderPriceGuideSchedule } from '../server/blog/article-presentation.js';
import { mountFamilyGuide } from '../src/lib/blogFamily.js';
import { calculateRentalAmount } from '../api/bookings.js';
import { fmtVND, estimateDeposit } from '../src/lib/rentalPricing.ts';

const site = 'https://www.carmatch.vn';
const cms = [
  ['thue-xe-dien-ai-tra-phi-sac', '2026-12-11T02:22:40.377102+00:00'],
  ['lap-ke-hoach-sac-xe-dien-khi-di-tinh', '2026-12-11T02:22:36.192516+00:00'],
].map(([slug, updatedAt]) => ({
  slug:{current:slug}, updatedAt, _id: slug, publishedAt:'2026-11-09', categories: [], bodyHtml:'CMS',
}));
const posts = [...electricPosts(site), ...cms.map(refreshElectricPost)];
const fleet = [
  ['vinfast-vf3-2025', 600000], ['vinfast-vf5-2024', 800000], ['vinfast-vf6', 1000000],
  ['vinfast-limo-green-2025', 1300000], ['mitsubishi-xpander-2023', 1000000],
].map(([slug, daily_base_price]) => ({slug, daily_base_price, published:true, km_per_day:300, km_surcharge:3000}));

test('four EV articles have distinct search intents, images, internal links and booking targets', () => {
  const hub = JSDOM.fragment(renderBlogHub(posts, {formatDate: v => v}));
  assert.equal(new Set(posts.map(p => applyBlogCover(p, site).editorialCover.file)).size, 4);
  for (const [i, post] of posts.entries()) {
    const slug = post.slug.current;
    const topic = ['chon-xe', 'chi-phi', 'chi-phi', 'di-tinh'][i];
    assert.ok(hub.querySelector('[data-topics~="' + topic + '"] a[href="/blog/' + slug + '"]'), slug);
    assert.ok(post.seoDescription.length <= 160);
    assert.equal(post.ctaPrimaryUrl, '#lich-thue');
    assert.equal(renderPriceGuideSchedule({...post, ctaEnabled:false}), '');
    assert.match(renderPriceGuideSchedule(post), /id="lich-thue"/);
    assert.doesNotMatch(post.bodyHtml,/Câu trả lời ngắn|{{|CarMatch/);
    assert.match(post.bodyHtml,/href="\/xe\//);
    if (i < 2) assert.equal(post.canonicalUrl,site+'/blog/'+slug);
  }
  assert.match(posts[1].bodyHtml, /minh họa.*chưa có số đo/);
  assert.match(posts[3].bodyHtml, /vinfastauto.com\/vn_vi\/tim-kiem-showroom-tram-sac/);
});

test('published dates and newer CMS edits survive a rebuild', () => {
  for (const post of cms) {
    const revision = refreshElectricPost(post);
    assert.equal(revision.publishedAt,post.publishedAt);
    assert.equal(revision._id, post._id);
    assert.equal(refreshElectricPost(revision),revision);
    assert.equal(electricSummary({slug:post.slug.current,updated_at:post.updatedAt}).title,revision.title);
    const later = {...post, updatedAt:'2026-12-14', bodyHtml:'Mới'};
    assert.equal(refreshElectricPost(later),later);
    assert.deepEqual(electricSummary({slug:later.slug.current,updated_at:later.updatedAt}),{});
  }
});

async function openGuide(t, i, rows = fleet) {
  t.mock.method(globalThis, 'fetch', async path => ({
    ok: true, json: async () => path === '/data/vehicles.json' ? rows : {rules:[]},
  }));
  const {window} = new JSDOM(renderPriceGuideSchedule(posts[i]), {url:site});
  t.after(() => window.close());
  const guide = window.document.querySelector('#lich-thue');
  const form = guide.querySelector('form');
  mountFamilyGuide(guide, form);
  await new Promise(resolve => setImmediate(resolve));
  const edit = (key,value) => {
    const field = form.elements.namedItem(key);
    field.value = value;
    (key === 'car' ? form : field).dispatchEvent(new window.Event('input', {bubbles:true}));
  };
  edit('from','2030-03-04'); edit('to','2030-03-05');
  edit('pickupHour','19'); edit('returnHour','10');
  return {form, edit, book: form.querySelector('.family-book'), result: form.querySelector('[data-result]'),
    compare: () => new URL(form.querySelector('[data-other]:not([hidden])').href).searchParams};
}

for (const [i,post] of posts.entries()) {
  test(post.slug.current + ' quotes rental only and forwards the same hours to book or compare', async t => {
    const {form,edit,book,compare} = await openGuide(t,i);
    for (const radio of form.querySelectorAll('[name=car]')) {
      edit('car', radio.value);
      const row = fleet.find(v => v.slug === radio.value);
      const amount = calculateRentalAmount('2030-03-04',19,'2030-03-05',10,row.daily_base_price);
      assert.equal(radio.closest('label').querySelector('strong').textContent, fmtVND(amount));
      assert.ok(form.querySelector('output').value.includes(fmtVND(estimateDeposit(amount))));
      const url = new URL(book.href);
      assert.equal(url.pathname, '/xe/'+row.slug);
      assert.equal(url.hash,'#booking');
      assert.equal(url.search, '?from=2030-03-04&to=2030-03-05&pickupHour=19&returnHour=10');
      assert.equal(compare().get('car'),row.slug);
      assert.notEqual(compare().get('other'),row.slug);
      assert.equal(compare().has('km'),false);
      for (const [k,v] of url.searchParams) assert.equal(compare().get(k),v);
    }
    edit('to','2030-03-04');
    assert.equal(book.hidden,true);
  });
}

test('tryout checklist keeps progress during vehicle changes', async t => {
  const {form,edit,result} = await openGuide(t,0);
  form.querySelector('input[type=checkbox]').click();
  edit('car','vinfast-vf5-2024');
  assert.match(result.textContent,/1\/5/);
});

test('Limo consumption, recharge and billed expense are separate even after reversing cars', async t => {
  const {edit,result,book,compare} = await openGuide(t,1);
  assert.match(result.textContent,/54 kWh.*17,9 kWh.*0đ/);
  edit('unit','4000');
  assert.equal(compare().get('rate'),'239');
  assert.equal(compare().get('km'),'300');
  edit('car','mitsubishi-xpander-2023');
  assert.equal(compare().get('otherRate'),'239');
  assert.equal(compare().has('rate'),false);
  assert.equal(new URL(book.href).searchParams.has('otherRate'),false);
  edit('target','90');
  assert.match(result.textContent,/54 kWh.*54 kWh.*216.000đ/);
  edit('distance','0');
  assert.match(result.textContent,/Kiểm tra/);
  assert.equal(compare().has('km'),false);
  edit('distance','10'); edit('target','20');
  assert.equal(compare().get('otherRate'),'0');
});

test('included electricity, advance payments and refunds never change the deposit', async t => {
  const {form,edit,result} = await openGuide(t,2);
  const before = form.querySelector('output').value;
  assert.match(result.textContent,/25.000đ.*10.000đ/);
  edit('coverage','paid');
  assert.match(result.textContent,/105.000đ.*90.000đ/);
  edit('paid','110000');
  assert.match(result.textContent,/dư 5.000đ/);
  edit('paid','-1');
  assert.match(result.textContent,/Kiểm tra/);
  assert.equal(before, form.querySelector('output').value);
});

test('backup station calculations include the detour and stop at depleted charge', async t => {
  const {result,edit,compare} = await openGuide(t,3);
  assert.match(result.textContent,/30%.*20%/);
  edit('second','32'); assert.match(result.textContent,/14%.*Thiếu 6/);
  edit('first','160'); assert.match(result.textContent,/không đủ.*trạm A/);
  edit('initial','101'); assert.match(result.textContent,/Kiểm tra/);
  assert.equal(compare().has('km'),false);
});

test('a missing EV does not lead to a stale booking', async t => {
  const {book,edit} = await openGuide(t,1,fleet.filter(row=>!row.slug.includes('limo')));
  assert.equal(book.hidden,true);
  edit('car','mitsubishi-xpander-2023'); assert.equal(book.hidden,false);
});
