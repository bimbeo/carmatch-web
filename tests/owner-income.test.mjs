import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { calculatePartnerScenario as calculate, partnerScenarios } from '../src/app/pages/partnerCalculator.ts';
import { bindPartnerEstimate, partnerEstimateMarkup } from '../src/app/pages/partnerEstimate.ts';
import { ownerAvailabilityPost } from '../scripts/owner-availability-post.mjs';
import { renderBlogHub } from '../server/blog/hub.js';
import { applyBlogCover } from '../server/blog/cover-art.js';
import { renderPriceGuideSchedule } from '../server/blog/article-presentation.js';
import income from '../src/data/ownerIncome.json' with { type: 'json' };

const daily = {
  mode: 'daily',
  dailyRate: 800000,
  rentalDays: 8,
  availableDays: 12,
  ownerShare: 75,
  fixedCost: 2500000,
  variableCostPerDay: 100000,
  depreciation: 1500000,
  loanPayment: 0,
  monthlyTarget: 9000000,
  months: 3,
};

test('Owner gets paid for hired days only, with two separate break-even points', () => {
  const r = calculate(daily);
  assert.equal(r.unusedDays, 4);
  assert.equal(r.grossOwnerReceipts, 4800000);
  assert.equal(r.contributionPerDay, 500000);
  assert.equal(r.cashflowAfterLoan, 1500000);
  assert.equal(r.estimatedBeforeTax, 0);
  assert.equal(r.breakEvenDays, 5);
  assert.equal(r.costBreakEvenDays, 8);
  assert.deepEqual(
    partnerScenarios(daily).map((s) => [s.rentalDays, s.cashflowAfterLoan]),
    [
      [4, -500000],
      [8, 1500000],
      [12, 3500000],
    ],
  );
  for (let availableDays = 0; availableDays <= 31; availableDays++) {
    const points = partnerScenarios({ ...daily, availableDays });
    assert.ok(points.every((p) => p.rentalDays <= availableDays && p.unusedDays >= 0));
    assert.equal(points.length, new Set(points.map((p) => p.rentalDays)).size);
  }
});
test('Loans reduce cash once, only interest and depreciation reduce pre-tax result', () => {
  const input = { ...daily, loanPayment: 3000000, interest: 500000 };
  const r = calculate(input);
  assert.equal(r.cashflowAfterLoan, -1500000);
  assert.equal(r.estimatedBeforeTax, -500000);
  assert.equal(r.breakEvenDays, 11);
  assert.equal(r.costBreakEvenDays, 9);
  const m = calculate({ ...input, mode: 'monthly' });
  assert.equal(m.requiredMonthlyCash, 5500000);
  assert.equal(m.requiredMonthlyCost, 4500000);
  assert.equal(m.cashflowForPeriod, 10500000);
  assert.equal(m.estimatedBeforeTax, 4500000);
  assert.equal(m.costBreakEvenDays, null);
  assert.equal(calculate({ ...input, interest: undefined }).estimatedBeforeTax, null);
  assert.equal(calculate({ ...input, depreciation: undefined }).costBreakEvenDays, null);
});
test('Handles zero days, zero or negative daily margins and rounding', () => {
  assert.equal(calculate({ ...daily, availableDays: 0 }).cashflowAfterLoan, -2500000);
  assert.equal(calculate({ ...daily, ownerShare: 0 }).breakEvenDays, null);
  assert.equal(calculate({ ...daily, variableCostPerDay: 600000 }).costBreakEvenDays, null);
  assert.equal(calculate({ ...daily, variableCostPerDay: 600001 }).breakEvenDays, null);
  assert.equal(calculate({ ...daily, fixedCost: 0 }).breakEvenDays, 0);
  assert.equal(calculate({ ...daily, fixedCost: 2500001 }).breakEvenDays, 6);
  assert.equal(calculate({ ...daily, loanPayment: 5000000 }).breakEvenDays, 15);
});
function mount() {
  const { window } = new JSDOM(
    partnerEstimateMarkup('<select id="regionCalc"><option>Cầu Giấy</option></select>') +
      '<input type="number" min="2000" value="1998">',
  );
  const doc = window.document;
  const form = bindPartnerEstimate(doc.body, new window.AbortController().signal, () => {});
  const q = (id) => doc.getElementById(id);
  const edit = (id, value) => {
    const field = q(id);
    if (typeof value === 'boolean') field.checked = value;
    else field.value = String(value);
    field.dispatchEvent(new window.Event('input', { bubbles: true }));
  };
  return { form, q, edit, doc };
}
test('Prerender and interactive result match, preserved dates are not sent as availability', () => {
  const { form, q, edit, doc } = mount();
  const before = q('incomeResult').textContent;
  form.setMode('daily');
  assert.equal(q('incomeResult').textContent, before);
  assert.equal(q('netValue').textContent, '1.500.000đ');
  assert.equal(
    new Set([...doc.querySelectorAll('[id]')].map((x) => x.id)).size,
    doc.querySelectorAll('[id]').length,
  );
  assert.equal(form.formSummary.availability, 'Ngày thường');
  assert.doesNotMatch(form.formSummary.note, /000đ/);
  edit('daysText', 'Ngày thường');
  assert.equal(form.formSummary.availability, 'Cuối tuần');
  edit('includeNumbers', true);
  assert.match(form.formSummary.note, /1\.500\.000đ/);
  edit('rentalDays', 15);
  assert.equal(form.formSummary, null);
  assert.ok(q('incomeResult').textContent.includes('vượt quá'));
  form.setMode('monthly');
  assert.equal(q('netValue').textContent, '6.500.000đ');
  assert.equal(form.formSummary.availability, 'Trọn tháng');
  assert.equal(form.formSummary.duration, '3 tháng');
  assert.doesNotMatch(form.formSummary.note, /ngày rảnh/);
});
test('Invalid figures block attachment, missing depreciation or interest does not invent a profit', () => {
  const { form, q, edit } = mount();
  form.setMode('daily');
  edit('ownerShare', 101);
  assert.equal(form.formSummary, null);
  edit('ownerShare', 75);
  edit('loanEnabled', true);
  edit('loanPayment', 3000000);
  assert.equal(q('netValue').textContent, '-1.500.000đ');
  assert.equal(q('costResult').textContent, 'Chưa đủ dữ liệu');
  edit('interest', 4000000);
  assert.equal(form.formSummary, null);
  edit('interest', 500000);
  assert.equal(q('costResult').textContent, '-500.000đ');
  edit('depreciation', '');
  assert.equal(q('costResult').textContent, 'Chưa đủ dữ liệu');
  edit('loanEnabled', false);
  assert.equal(q('netValue').textContent, '1.500.000đ');
});
test('Evergreen owner article lives under the owner filter and points to owner actions', () => {
  const site = 'https://www.carmatch.vn';
  const post = applyBlogCover(ownerAvailabilityPost(site), site);
  const hub = JSDOM.fragment(renderBlogHub([post], { formatDate: (x) => x }));
  const body = JSDOM.fragment(post.bodyHtml);
  assert.ok(hub.querySelector('[data-topics~="chu-xe"] a[href="' + income.guide + '"]'));
  assert.equal(post.canonicalUrl, site + income.guide);
  assert.equal(post.ctaPrimaryUrl, '/hop-tac#dang-ky');
  assert.equal(renderPriceGuideSchedule(post), '');
  assert.equal(post.editorialCover.file, 'lich-ranh-chu-xe');
  assert.ok(post.seoDescription.length <= 160);
  for (const href of [
    '/hop-tac#thu-nhap',
    '/hop-tac#dang-ky',
    '/blog/hop-dong-hop-tac-cho-thue-xe-can-dieu-khoan-gi',
    '/tai-lieu/mau-bien-ban-ban-giao-oto-tu-lai',
  ])
    assert.ok(body.querySelector('a[href="' + href + '"]'));
});
