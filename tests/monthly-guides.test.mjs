import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { JSDOM } from 'jsdom';
import { monthlyDecisionPosts, invoiceSlug, monthlyInvoiceGuide } from '../server/blog/monthly-guides.js';
import { refreshPriorityGuide, airportGuideSummary } from '../server/blog/priority-guides.js';
import { renderPriceGuideSchedule } from '../server/blog/article-presentation.js';
import { applyBlogCover } from '../server/blog/cover-art.js';
import { sanitizeBlogHtml } from '../server/blog/sanitize.js';
import { estimatedMonthlyVat, monthlyDeposit } from '../src/data/monthlyTerms.mjs';
import { geoPriorityPages } from '../src/data/geoKnowledge.ts';
import { monthlyToday, monthlyBudget, monthlyRequest, shiftDay } from '../src/lib/monthlyGuide.ts';
import { requestText } from '../src/lib/blogMonthly.js';
import { buildMonthlyLeadInsert, validateMonthlyLead } from '../api/_monthly-lead.js';

const site = 'https://www.carmatch.vn';
const invoice = { slug: { current: invoiceSlug }, publishedAt: '2026-11-09', updatedAt: '2026-12-11' };
const posts = [...monthlyDecisionPosts(site), refreshPriorityGuide(invoice)];
const now = new Date('2026-12-12T17:01:00Z');
const schedule = {
  guide: 'monthly', intent: 'project', start: '2026-12-13', vehicle: 'mitsubishi-xpander-2023',
  months: '2', units: '2', audience: 'business', km: '4200', drivers: '3',
};
const parse = overrides => monthlyRequest(new URLSearchParams({ ...schedule, ...overrides }), now);

test('five distinct monthly articles have covers, answers, useful links and the matching schedule', () => {
  assert.equal(new Set(posts.map(p => p.slug.current)).size, 5);
  const covers = new Set();
  for (const [index, post] of posts.entries()) {
    const path = '/blog/' + post.slug.current;
    const pages = geoPriorityPages.filter(page => page.path === path);
    assert.equal(pages.length, 1, path);
    assert.ok(pages[0].directAnswer && pages[0].internalLinks.length >= 2);
    const { editorialCover } = applyBlogCover(post, site);
    covers.add(editorialCover.file);
    assert.ok(editorialCover.alt && post.seoTitle && post.seoDescription.length <= 160);
    const html = sanitizeBlogHtml(post.bodyHtml);
    assert.match(html, /<table/);
    assert.ok(html.includes('href="/thue-xe-thang') && html.includes('href="/blog/'), path);
    assert.equal(renderPriceGuideSchedule({ ...post, ctaEnabled: false }), '');
    const doc = new JSDOM(renderPriceGuideSchedule(post)).window.document;
    const form = doc.querySelector('[data-tool="monthly"] form');
    assert.equal(form.getAttribute('action'), '/thue-xe-thang#monthly-builder');
    assert.equal(form.elements.intent.value, ['term', 'project', 'rfq', 'change', 'invoice'][index]);
    assert.equal(Number(form.elements.months.value), [3, 2, 3, 1, 1][index]);
    assert.ok(doc.querySelector('[data-fallback] a'));
  }
  assert.equal(covers.size, 5);
});

test('monthly guides and the invoice summary agree on VAT and the first payment', () => {
  const answer = geoPriorityPages.find(page => page.path === '/blog/' + invoiceSlug);
  for (const text of [posts[0].bodyHtml, posts[4].bodyHtml, posts[4].excerpt, answer.directAnswer]) {
    assert.match(text, /10%/);
    assert.doesNotMatch(text, /\b8%/);
  }
  for (const amount of ['1.400.000đ', '15.400.000đ', '35.400.000đ']) {
    assert.ok(posts[4].bodyHtml.includes(amount), amount);
  }
  assert.match(posts[0].bodyHtml, /15,4 triệu/);
  assert.match(posts[0].bodyHtml, /35,4 triệu/);
});

test('keep original invoice publication and yield to newer editorial changes', () => {
  assert.equal(posts[4].publishedAt, invoice.publishedAt);
  assert.equal(posts[4].title, monthlyInvoiceGuide.title);
  assert.equal(airportGuideSummary({ slug: invoiceSlug, updated_at: invoice.updatedAt }).title, monthlyInvoiceGuide.title);
  const next = { ...invoice, updatedAt: '2026-12-14', title: 'CMS update' };
  assert.equal(refreshPriorityGuide(next), next);
  assert.deepEqual(airportGuideSummary({ slug: invoiceSlug, updated_at: next.updatedAt }), {});
});

test('30-day periods use local start dates, keep deposit separate and never manufacture a missing price', () => {
  assert.equal(monthlyToday(now), '2026-12-13');
  assert.equal(shiftDay('2028-01-30', 30), '2028-02-29');
  assert.equal(shiftDay('2027-02-29', 30), '');
  assert.equal(shiftDay('2026-12-13', 60), '2027-02-11');
  const vf5 = monthlyBudget(14000000, 1, 6);
  assert.deepEqual(vf5, { perPeriod: 14000000, total: 84000000 });
  assert.equal(estimatedMonthlyVat(vf5.perPeriod), 1_400_000);
  assert.equal(vf5.perPeriod + estimatedMonthlyVat(vf5.perPeriod) + monthlyDeposit('VinFast VF 5'), 35_400_000);
  assert.deepEqual(monthlyBudget(16000000, 2, 2), { perPeriod: 32000000, total: 64000000 });
  for (const args of [[0,1,1], [null,1,1], [1,0,1], [1,1,4], [10000000,51,12]]) assert.equal(monthlyBudget(...args), null);
});

test('quote handoff rejects ambiguous, expired or invalid choices and only copies user-facing fields', () => {
  for (const values of [{ guide:'other' }, { intent:'__proto__' }, { start:'2026-12-12' }, { start:'2027-02-29' },
    { vehicle:'?' }, { audience:'personal' }, { audience:'x' }, { months:'4' }, { km:'0' }, { drivers:'100' },
    { units:'2.5' }, { units:'1e1' }]) assert.equal(parse(values), null);
  for (const key of Object.keys(schedule)) {
    const params = new URLSearchParams(schedule);
    params.append(key, schedule[key]);
    assert.equal(monthlyRequest(params, now), null);
    params.delete(key);
    assert.equal(monthlyRequest(params, now), null);
  }
  assert.doesNotMatch(parse({ intent:'term', note:'secret' }).notes, /secret|4.200 km|3 người lái/);
  assert.match(parse({ intent:'invoice' }).notes, /hóa đơn công ty/);
  const rfq = requestText(parse({ intent:'rfq' }), 'Xpander');
  for (const detail of ['13/12/2026', '2 tháng', '2 xe', 'Xpander', '4200 km', '3 người lái', 'VAT']) assert.ok(rfq.includes(detail));
});

test('two-month project reaches CRM with the actual need distinct from the 4,000 km allowance', () => {
  const request = parse({});
  const payload = {
    form_type:'monthly_business_lead', customer_type:'business', scenario:'project', vehicle_group:'mpv',
    quantity:request.units, duration:request.months, expected_km_per_vehicle_month:4000, days_plan:'30',
    operation_mode:'self', invoice_required:true, company_name:'ABC', name:'A', phone:'0900000000',
    preferred_contact_channel:'zalo', source_page:'/thue-xe-thang', note:request.notes,
  };
  assert.equal(validateMonthlyLead(payload, 'monthly:12345678-1234-1234-1234-123456789012'), null);
  const { note } = buildMonthlyLeadInsert(payload, 'CMTH-12345');
  for (const detail of ['13/12/2026','2 tháng','4.200 km','3 người lái','4000 km','VAT: 10%']) assert.ok(note.includes(detail), detail);
});

test('offline comparison reconciles the three example quotes, separates deposits and flags unknown rates', () => {
  const file = new URL('../public/tai-lieu/so-ba-bao-gia-xe-thang.html', import.meta.url);
  const { window } = new JSDOM(readFileSync(file, 'utf8'), { runScripts:'dangerously' });
  const cards = window.document.querySelectorAll('.grid section');
  assert.equal(cards.length, 3);
  function fill(i, values) {
    const inputs = cards[i].querySelectorAll('input[type=number]');
    values.forEach((v,j) => { inputs[j].value = v; });
    inputs[0].dispatchEvent(new window.Event('input', { bubbles:true }));
    return cards[i].querySelector('output').value;
  }
  assert.match(fill(0,[15000000,4000,'',0,20000000]), /90\.000\.000đ[\s\S]*40\.000\.000đ/);
  assert.match(fill(1,[14800000,4000,'',2000000,15000000]), /90\.800\.000đ/);
  assert.match(fill(2,[15200000,4000,'',0,15000000]), /91\.200\.000đ/);
  assert.equal(fill(0,[15000000,3000,'',0,0]), 'Chưa đủ số liệu');
  assert.match(fill(0,[15000000,3000,1000,0,0]), /93\.000\.000đ/);
  assert.equal(fill(0,[15000000,3000,1000,'',0]), 'Chưa đủ số liệu');
  window.close();
});
