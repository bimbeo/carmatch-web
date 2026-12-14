import content from '../../data/ownerIncome.json' with { type: 'json' };
import {
  PARTNER_MODELS,
  PARTNER_QUICK_TIERS,
  calculatePartnerScenario,
  partnerScenarios,
  formatPartnerMoney as money,
  formatPartnerQuickValue,
  type PartnerCalculatorInput,
  type PartnerMode,
} from './partnerCalculator.ts';

const example: PartnerCalculatorInput = {
  mode: 'daily',
  ...PARTNER_MODELS['VinFast VF5'],
  availableDays: 12,
  rentalDays: 8,
  months: 3,
  ownerShare: 75,
  fixedCost: 2_500_000,
  variableCostPerDay: 100_000,
  loanPayment: 0,
  interest: 0,
  depreciation: 1_500_000,
};

const row = (label: string, value: string, id: string) =>
  `<div class="metric-line"><span>${label}</span><b id="${id}">${value}</b></div>`;
const days = (n: number | null) => (n == null ? 'Không đạt' : n + ' ngày');
const amount = (n: number | null) => (n == null ? 'Chưa đủ dữ liệu' : money(n));

export function estimateSummary(input: PartnerCalculatorInput) {
  const r = calculatePartnerScenario(input);
  const daily = input.mode === 'daily';
  const limit = input.availableDays ?? 31;
  const gap = (n: number | null) => {
    if (n == null) return 'Mỗi ngày thuê không tạo thêm tiền để bù khoản cố định.';
    if (n > limit) return `Cần thêm ${n - limit} ngày ngoài ${limit} ngày rảnh.`;
    if (n > input.rentalDays) return `Cần thuê thêm ${n - input.rentalDays} ngày trong lịch rảnh.`;
    return 'Đủ bù theo kịch bản này.';
  };
  const cashHint =
    r.contributionPerDay <= 0
      ? 'Mỗi ngày thuê còn 0đ hoặc âm. Hãy kiểm tra lại giá và chi phí theo ngày.'
      : gap(r.breakEvenDays);
  const costHint =
    r.requiredMonthlyCost == null
      ? 'Nhập khấu hao và phần lãi nếu có để tính tiếp.'
      : daily && r.contributionPerDay > 0
        ? gap(r.costBreakEvenDays)
        : '';
  const scenarios = partnerScenarios(input);
  return `<div class="result-top">
    <div class="tag">${daily ? `${input.rentalDays}/${limit} ngày có khách · ${r.unusedDays} ngày còn trống` : `Giao xe theo tháng · ${input.months} tháng`}</div>
    <h3 id="metricLabel">Dòng tiền mỗi tháng${input.loanPayment ? ' sau trả góp' : ' sau chi phí'}</h3>
    <strong id="netValue" class="income-total">${money(r.cashflowAfterLoan)}</strong>
    <p id="cashWarning">${r.cashflowAfterLoan < 0 ? 'Bạn cần bù phần thiếu theo các khoản đã nhập.' : 'Chưa trừ khấu hao và thuế.'}</p>
  </div>
  <div class="result-body">
    ${row('Phần chủ xe nhận', money(r.grossOwnerReceipts), 'grossValue')}
    ${row('Chi phí cố định', money(input.fixedCost), 'expenseValue')}
    ${daily ? row('Chi theo ngày thuê', money(r.variableCostTotal), 'variableValue') : ''}
    ${input.loanPayment ? row('Trước trả góp', money(r.cashflowAfterOperatingCost), 'periodValue') + row('Trả gốc và lãi', money(input.loanPayment), 'loanValue') : ''}
    ${!daily ? row(`Dòng tiền ${input.months} tháng`, money(r.cashflowForPeriod), 'totalOutValue') : ''}
    ${row('Kết quả trước thuế, đã tính khấu hao', amount(r.estimatedBeforeTax), 'costResult')}
    <div class="break-even">
      <h3>Điểm hòa vốn ${daily ? 'theo ngày thuê' : 'theo tháng'}</h3>
      ${daily ? `<p class="note">Mỗi ngày có khách còn ${money(r.contributionPerDay)} sau chi phí theo ngày.</p>` : ''}
      ${row('Bù chi tiền mặt', daily ? days(r.breakEvenDays) : money(r.requiredMonthlyCash), 'breakEvenValue')}
      ${daily ? `<p class="note" id="breakEvenHelp">${cashHint}</p>` : ''}
      ${row('Bù chi phí và khấu hao', daily && r.requiredMonthlyCost != null ? days(r.costBreakEvenDays) : amount(r.requiredMonthlyCost), 'costBreakEven')}
      ${costHint ? `<p class="note">${costHint}</p>` : ''}
    </div>
    ${
      daily && scenarios.length > 1
        ? `<table class="income-scenarios">
      <caption>Thay đổi số ngày có khách</caption>
      <thead><tr><th scope="col">Ngày thuê</th><th scope="col">Dòng tiền</th><th scope="col">Trước thuế</th></tr></thead>
      <tbody>${scenarios
        .map(
          (s) => `<tr class="${s.rentalDays === input.rentalDays ? 'chosen' : ''}">
        <th scope="row">${s.rentalDays} ngày</th><td>${money(s.cashflowAfterLoan)}</td><td>${s.estimatedBeforeTax == null ? '—' : money(s.estimatedBeforeTax)}</td>
      </tr>`,
        )
        .join('')}</tbody></table>`
        : ''
    }
    <p class="note">Số liệu theo giả định của bạn. Car Match thẩm định từng xe trước khi thống nhất mức thu và lịch khai thác.</p>
  </div>`;
}

function numeric(id: string, label: string, value: number, max = 200_000_000, help = '', quick = '') {
  const isMoney = max > 100;
  return `<div class="field"><label for="${id}">${label}</label>
    <input id="${id}" type="number" min="0" max="${max}" step="1" inputmode="numeric" value="${id === 'interest' ? '' : value}" ${id === 'depreciation' || id === 'interest' ? '' : 'required'}>
    ${isMoney ? `<span class="money-display" id="${id}Display">${id === 'interest' ? '' : money(value)}</span>` : ''}${quick}${help ? `<small>${help}</small>` : ''}
  </div>`;
}

function options(values: string[], selected = '') {
  return values.map((x) => `<option${x === selected ? ' selected' : ''}>${x}</option>`).join('');
}
function quickValues(id: string, values: number[], current: number) {
  return `<div class="quick-row" data-quick="${id}">${values.map((v) => `<button type="button" class="mini-quick" data-val="${v}" aria-pressed="${v === current}">${id === 'daysAvailable' ? v + ' ngày' : formatPartnerQuickValue(v)}</button>`).join('')}</div>`;
}
const tiers = (value: number, step: number) =>
  PARTNER_QUICK_TIERS.map((t) => Math.round((value * t.ratio) / step) * step);

// All strings in this template come from the site's markup and editorial data.
export function partnerEstimateMarkup(regionSelect: string) {
  return `<section class="section green" id="thu-nhap"><div class="wrap">
    <div class="tag eyeline">02 / Công cụ dành cho chủ xe</div>
    <h2 class="heading">Tính thu nhập cho thuê xe nhàn rỗi</h2>
    <p class="lede">Mở lịch 12 ngày, có khách 8 ngày thì còn bao nhiêu? Đổi số ngày thuê và chi phí để tìm điểm hòa vốn của xe bạn.</p>
    <div class="calc-grid">
      <div class="calc-card">
        <div class="income-modes" role="group" aria-label="Cách tính thu nhập">
          <button type="button" data-estimate="daily" aria-pressed="true">Theo ngày rảnh</button>
          <button type="button" data-estimate="monthly" aria-pressed="false">Theo tháng</button>
        </div>
        <p class="note">Các số điền sẵn chỉ là ví dụ. Hãy thay bằng mức bạn muốn thử.</p>
        <div class="fields">
          <div class="field"><label for="carModelCalc">Mẫu xe</label><select id="carModelCalc">${options([...Object.keys(PARTNER_MODELS), 'Xe khác'], 'VinFast VF5')}</select></div>
          <div class="field"><label for="regionCalc">Khu vực đỗ xe</label>${regionSelect}</div>
        </div>
        <div class="fields" id="monthlyFields" hidden>
          ${numeric('monthlyTarget', 'Chủ xe nhận mỗi tháng (đ)', example.monthlyTarget, 200_000_000, '', quickValues('monthlyTarget', tiers(example.monthlyTarget, 100_000), example.monthlyTarget))}
          <div class="field"><label for="months">Thời hạn thử</label><select id="months">${[1, 3, 6, 12].map((m) => `<option value="${m}"${m === 3 ? ' selected' : ''}>${m} tháng</option>`).join('')}</select></div>
        </div>
        <div class="fields" id="dailyFields">
          ${numeric('daysAvailable', 'Ngày rảnh mỗi tháng', 12, 31, '', quickValues('daysAvailable', [8, 10, 12], 12))}
          ${numeric('rentalDays', 'Dự kiến có khách (ngày)', 8, 12, 'Chỉ tính những ngày được thuê.')}
          ${numeric('dayPrice', 'Giá thuê mỗi ngày (đ)', example.dailyRate, 10_000_000, '', quickValues('dayPrice', tiers(example.dailyRate, 50_000), example.dailyRate))}
          ${numeric('ownerShare', 'Phần chủ xe nhận (%)', 75, 100, 'Tỷ lệ giả định, cần thỏa thuận.')}
          <div class="field wide"><label for="daysText">Ngày bạn muốn giữ xe cho mình</label><select id="daysText">${options(['Cuối tuần', 'Ngày thường', 'Lịch linh hoạt'])}</select></div>
        </div>
        <h3>Chi phí bạn chịu</h3>
        <div class="fields">
          ${numeric('expenses', 'Cố định mỗi tháng (đ)', example.fixedCost, 200_000_000, 'Gửi xe, bảo hiểm, bảo dưỡng định kỳ.')}
          <div id="dailyVariableWrap">${numeric('variableCost', 'Mỗi ngày cho thuê (đ)', example.variableCostPerDay, 5_000_000, 'Vệ sinh, giao nhận quy về một ngày thuê.')}</div>
          ${numeric('depreciation', 'Khấu hao mỗi tháng (đ)', example.depreciation!, 200_000_000, 'Chưa biết thì để trống. Nhập 0 nếu bỏ qua.')}
          <div class="field"><label class="loan-toggle"><input id="loanEnabled" type="checkbox"><span>Có trả góp</span></label><small>Không cộng khoản vay hoặc khấu hao vào chi phí cố định.</small></div>
        </div>
        <div class="fields" id="loanDetails" hidden>
          ${numeric('loanPayment', 'Gốc và lãi mỗi tháng (đ)', 0)}
          ${numeric('interest', 'Trong đó, tiền lãi (đ)', 0, 200_000_000, 'Chưa rõ phần lãi thì để trống.')}
        </div>
        <p id="incomeError" hidden></p>
        <a class="btn outline full income-jump" href="#ket-qua">Xem kết quả ↓</a>
      </div>
      <aside class="result-card" id="ket-qua" aria-label="Ước tính theo tháng">
        <div id="incomeResult" aria-live="polite" aria-atomic="true">${estimateSummary(example)}</div>
        <div class="income-actions">
          <label class="loan-toggle"><input type="checkbox" id="includeNumbers"><span>Đính kèm số tiền vào đăng ký</span></label>
          <a class="btn dark full" href="#dang-ky" id="calcCTA">Đăng ký tư vấn với lịch này ↗</a>
          <div><button class="btn outline" id="copyCalc" type="button">Sao chép</button><button class="btn outline" data-zalo-context="calc" type="button">Chép và mở Zalo ↗</button></div>
        </div>
      </aside>
    </div>
    <div class="income-help" id="cach-tinh">
      ${content.faq.map(({ question, answer }) => `<details><summary>${question}</summary><p>${answer}</p></details>`).join('')}
      <a href="${content.guide}">Cách giữ xe dùng cuối tuần và bàn giao theo lịch rảnh →</a>
      <a href="/blog/hop-dong-hop-tac-cho-thue-xe-can-dieu-khoan-gi">Điều khoản cần thống nhất trước khi giao xe →</a>
    </div>
  </div></section>`;
}

export function bindPartnerEstimate(root: HTMLElement, signal: AbortSignal, onEdit: (action: string) => void) {
  const field = (id: string) => root.querySelector<HTMLInputElement>('#' + id)!;
  const val = (id: string) => field(id).value;
  const num = (id: string) => Number(val(id));
  const opt = (id: string) => (val(id) ? num(id) : undefined);
  let mode: PartnerMode = 'daily';
  let value: PartnerCalculatorInput | null = null;
  function refresh() {
    const daily = mode === 'daily';
    field('monthlyFields').hidden = daily;
    field('dailyFields').hidden = !daily;
    field('dailyVariableWrap').hidden = !daily;
    const loan = field('loanEnabled').checked;
    field('loanDetails').hidden = !loan;
    field('rentalDays').max = String(num('daysAvailable'));
    field('interest').max = String(num('loanPayment'));
    root
      .querySelectorAll<HTMLElement>('[data-estimate]')
      .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.estimate === mode)));
    root.querySelectorAll<HTMLButtonElement>('.mini-quick').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.val === val(b.parentElement!.dataset.quick!)));
    });
    const inputs = [...root.querySelectorAll<HTMLInputElement>('#thu-nhap input[type=number]')].filter(
      (e) => !e.closest('[hidden]'),
    );
    for (const el of inputs) {
      const display = field(el.id + 'Display');
      if (display) display.textContent = el.value && el.validity.valid ? money(Number(el.value)) : '';
      el.setAttribute('aria-invalid', String(!el.validity.valid));
    }
    const invalid = inputs.find((e) => !e.validity.valid);
    field('incomeResult').nextElementSibling?.toggleAttribute('hidden', !!invalid);
    if (invalid) {
      value = null;
      const help =
        invalid.id === 'rentalDays' && invalid.validity.rangeOverflow
          ? 'Số ngày có khách không thể vượt quá số ngày rảnh.'
          : invalid.id === 'interest' && invalid.validity.rangeOverflow
            ? 'Tiền lãi không thể lớn hơn tổng trả góp.'
            : `${invalid.labels?.[0]?.textContent} cần là số nguyên từ 0 đến ${Number(invalid.max).toLocaleString('vi-VN')}.`;
      field('incomeResult').textContent = help;
      field('incomeError').textContent = help;
      field('incomeError').hidden = false;
      return;
    }
    field('incomeError').hidden = true;
    value = {
      mode,
      availableDays: num('daysAvailable'),
      rentalDays: num('rentalDays'),
      dailyRate: num('dayPrice'),
      ownerShare: num('ownerShare'),
      fixedCost: num('expenses'),
      variableCostPerDay: num('variableCost'),
      loanPayment: loan ? num('loanPayment') : 0,
      interest: loan ? opt('interest') : 0,
      depreciation: opt('depreciation'),
      monthlyTarget: num('monthlyTarget'),
      months: num('months'),
    };
    field('incomeResult').innerHTML = estimateSummary(value);
  }
  function draft(withMoney = true) {
    if (!value) return '';
    const r = calculatePartnerScenario(value);
    const lines = [`${val('carModelCalc')} · ${val('regionCalc')}`];
    if (mode === 'daily') {
      lines.push(
        `Mở ${value.availableDays} ngày/tháng, thử ${value.rentalDays} ngày có khách.`,
        `Ưu tiên giữ xe cho chủ xe: ${val('daysText')}.`,
      );
      if (withMoney)
        lines.push(
          `Giá ${money(value.dailyRate)}/ngày · Chủ xe ${value.ownerShare}% · Chi ${money(value.variableCostPerDay)}/ngày thuê.`,
          `Hòa vốn tiền mặt: ${days(r.breakEvenDays)} · Tính khấu hao: ${r.requiredMonthlyCost == null ? 'chưa đủ dữ liệu' : days(r.costBreakEvenDays)}.`,
        );
    } else lines.push(`Giao xe theo tháng · ${value.months} tháng.`);
    if (withMoney)
      lines.push(
        `Chủ xe nhận ${money(r.grossOwnerReceipts)}/tháng · Chi cố định ${money(value.fixedCost)}/tháng.`,
        `Trả góp ${money(value.loanPayment)} (lãi ${amount(value.interest ?? null)}) · Khấu hao ${amount(value.depreciation ?? null)}/tháng.`,
        `Dòng tiền ${money(r.cashflowAfterLoan)}/tháng · Trước thuế ${amount(r.estimatedBeforeTax)}/tháng.`,
      );
    lines.push('Số liệu giả định để trao đổi, cần xác nhận theo xe và thỏa thuận.');
    return lines.join('\n');
  }
  field('thu-nhap').addEventListener(
    'input',
    (event) => {
      const input = event.target as HTMLInputElement;
      if (input.id === 'carModelCalc') {
        const model = PARTNER_MODELS[input.value];
        if (model) {
          field('monthlyTarget').value = String(model.monthlyTarget);
          field('dayPrice').value = String(model.dailyRate);
        }
        for (const [id, values] of [
          ['monthlyTarget', tiers(model?.monthlyTarget ?? 0, 100000)],
          ['dayPrice', tiers(model?.dailyRate ?? 0, 50000)],
        ] as const) {
          const row = root.querySelector<HTMLElement>('div[data-quick="' + id + '"]')!;
          row.hidden = !model;
          row.querySelectorAll<HTMLButtonElement>('button').forEach((b, i) => {
            b.dataset.val = String(values[i]);
            b.textContent = formatPartnerQuickValue(values[i]);
          });
        }
      }
      refresh();
      onEdit('input_' + input.id);
    },
    { signal },
  );
  root.querySelectorAll<HTMLButtonElement>('.mini-quick').forEach((b) =>
    b.addEventListener(
      'click',
      () => {
        const id = b.parentElement!.dataset.quick!;
        field(id).value = b.dataset.val!;
        if (id === 'daysAvailable' && num('rentalDays') > num(id)) field('rentalDays').value = val(id);
        refresh();
        onEdit('quick_select');
      },
      { signal },
    ),
  );
  return {
    draft,
    setMode(next: PartnerMode) {
      mode = next;
      refresh();
    },
    get formSummary() {
      if (!value) return null;
      const keep = val('daysText');
      return {
        model: val('carModelCalc'),
        region: val('regionCalc'),
        note: draft(field('includeNumbers').checked),
        duration: mode === 'daily' ? `${value.availableDays} ngày rảnh/tháng` : `${value.months} tháng`,
        availability:
          mode === 'monthly'
            ? 'Trọn tháng'
            : keep === 'Cuối tuần'
              ? 'Ngày thường'
              : keep === 'Ngày thường'
                ? 'Cuối tuần'
                : 'Lịch thay đổi',
      };
    },
  };
}
