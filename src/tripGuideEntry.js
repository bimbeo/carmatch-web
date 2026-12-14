import { reconciliation } from './data/itineraryCosts.mjs';
import { mountProvincialGuide } from './lib/blogProvincial.js';
import { mountMonthlyGuide } from './lib/blogMonthly.js';
import { mountDriverGuide } from './lib/blogDriver.js';
import { mountAirportGuide } from './lib/blogAirport.js';
import { mountFamilyGuide } from './lib/blogFamily.js';
import { mountDurationGuide } from './lib/blogDuration.js';
import { airportLoadFromQuery, airportVehicleFit, AIRPORT_VEHICLES } from './data/airportTransfer.mjs';

// Works with static article markup and with a post loaded inside the app.
if (typeof customElements !== 'undefined' && !customElements.get('cm-trip-guide')) {
  customElements.define('cm-trip-guide', class extends HTMLElement {
    disconnectedCallback() {
      this.formObserver?.disconnect();
    }

    connectedCallback() {
      const form = this.querySelector('form');
      if (!form) return;
      // Keep the mobile contact bar clear of inline schedule and price controls.
      if ((this.dataset.season || ['provider', 'deposit', 'choice', 'monthly', 'provincial', 'refund'].includes(this.dataset.tool)) && this.ownerDocument.querySelector('.cm-static-mobile-conversion') && typeof IntersectionObserver !== 'undefined') {
        this.formObserver = new IntersectionObserver(([entry]) => {
          this.toggleAttribute('data-form-visible', entry.isIntersecting);
        }, { rootMargin: '-90px 0px 0px' });
        this.formObserver.observe(form);
      }
      if (this.dataset.tool === 'choice') {
        import('./lib/blogChoice.js').then(({ mountChoiceGuide }) => {
          if (this.isConnected && form.isConnected) mountChoiceGuide(this, form);
        });
        return;
      }
      if (this.dataset.tool === 'deposit') {
        import('./lib/blogDeposit.js').then(({ mountDepositGuide }) => {
          if (this.isConnected && form.isConnected) mountDepositGuide(this, form);
        });
        return;
      }
      if (this.dataset.tool === 'provider') {
        import('./lib/blogProvider.js').then(({ mountProviderGuide }) => {
          if (this.isConnected && form.isConnected) mountProviderGuide(this, form);
        });
        return;
      }
      if (this.dataset.tool === 'provincial') return mountProvincialGuide(this, form);
      if (this.dataset.tool === 'monthly') return mountMonthlyGuide(this, form);
      if (this.dataset.tool === 'driver') return mountDriverGuide(form);
      if (this.dataset.tool === 'airport') return mountAirportGuide(this, form);
      if (this.dataset.tool === 'family') return mountFamilyGuide(this, form);
      if (this.dataset.tool === 'duration') return mountDurationGuide(this, form);
      const output = form.querySelector('output');
      if (this.dataset.tool === 'refund') {
        const result = form.querySelector('output');
        form.onsubmit = event => event.preventDefault();
        form.oninput = () => {
          const balance = reconciliation(Object.fromEntries(Array.from(form.querySelectorAll('input'), input => [input.name, input.valueAsNumber])));
          result.value = !form.checkValidity() ? 'Nhập số tiền bằng đồng, từ 0 trở lên.'
            : balance < 0 ? 'Tổng đã trừ và đã nhận lại vượt số tiền đã giao. Kiểm tra lại biên nhận.'
            : balance === 0 ? 'Các khoản đã khớp.' : 'Còn cần đối chiếu ' + balance.toLocaleString('vi-VN') + 'đ';
        };
        form.oninput();
        this.hidden = false;
        return;
      }
      if (this.dataset.tool === 'odo') {
        form.onsubmit = event => event.preventDefault();
        const fields = ['odoStart', 'odoEnd', 'allowance', 'rate'].map(name => form.elements.namedItem(name));
        const fmt = new Intl.NumberFormat('vi-VN');
        form.oninput = () => {
          if (fields.some(input => !input.validity.valid)) {
            output.value = 'Điền đủ bốn số nguyên không âm, không dùng dấu phân cách.';
            return;
          }
          const [start, end, allowance, rate] = fields.map(input => input.valueAsNumber);
          if (end < start) {
            output.value = 'Số ODO lúc trả phải bằng hoặc lớn hơn số lúc nhận.';
            return;
          }
          const km = end - start;
          const excess = Math.max(0, km - allowance);
          output.value = 'Đã đi ' + fmt.format(km) + ' km · ' + (excess ? 'Vượt ' + fmt.format(excess) + ' km' : 'Trong hạn mức')
            + ' · Phí vượt dự kiến ' + fmt.format(excess * rate) + 'đ';
        };
        form.oninput();
        return;
      }
      if (this.dataset.tool === 'battery') {
        form.onsubmit = event => event.preventDefault();
        form.oninput = () => {
          const target = form.elements.namedItem('target');
          const actual = form.elements.namedItem('actual');
          if (!target.validity.valid || !actual.validity.valid) {
            output.value = 'Nhập hai số nguyên từ 0 đến 100.';
            return;
          }
          const gap = target.valueAsNumber - actual.valueAsNumber;
          output.value = gap > 0
            ? 'Còn thiếu ' + gap + ' điểm phần trăm so với mức hẹn. Xác nhận cách bù trước khi trả xe.'
            : 'Đã đạt mức pin bạn nhập. Nhớ kiểm tra lại tại điểm trả.';
        };
        form.oninput();
        return;
      }
      if (output) {
        form.onchange = () => {
          const load = airportLoadFromQuery(new URLSearchParams(new FormData(form)));
          const fit = load && airportVehicleFit(load)[0];
          output.value = fit
            ? AIRPORT_VEHICLES[fit] + ' · Car Match sẽ kiểm tra sức chứa theo mẫu xe và kích thước hành lý.'
            : 'Cần kiểm tra riêng. Gửi kích thước các kiện để Car Match tư vấn xe lớn hoặc chia xe.';
        };
      } else {
        const from = form.elements.namedItem('from');
        const to = form.elements.namedItem('to');
        from.min = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date());
        form.onchange = () => { to.min = from.value || from.min; };
      }
      form.onchange();
    }
  });
}
