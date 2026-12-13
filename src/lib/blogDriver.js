import { dayDriverSchedule } from './driverQuote.ts';

export function mountDriverGuide(form) {
  const { date, start, end } = form.elements;
  const output = form.querySelector('output');
  const money = value => (value * 1000).toLocaleString('vi-VN') + 'đ';
  const amounts = Array.from(form.querySelectorAll('input[type=number]'));
  form.hidden = false;
  date.min = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date());
  form.oninput = () => {
    end.setCustomValidity('');
    if (amounts.some(input => !input.validity.valid)) {
      output.value = 'Nhập đủ các khoản bằng số nguyên không âm. Nhập 0 nếu đã gồm trong giá.';
      return;
    }
    const [trip, bundle, wait, rate, extra, over] = amounts.map(input => input.valueAsNumber);
    const a = trip + wait * rate + extra;
    const b = bundle + over;
    const diff = a === b ? 'Hai cách bằng nhau.' : (a < b ? 'Theo chuyến' : 'Gói giờ') + ' rẻ hơn ' + money(Math.abs(a - b)) + '.';
    output.value = `Theo chuyến ${money(a)} · Gói giờ ${money(b)}. ${diff}`;
  };
  form.oninput();
  form.onsubmit = event => {
    event.preventDefault();
    if (!dayDriverSchedule(date.value, start.value, end.value)) {
      end.setCustomValidity('Chọn giờ đón sắp tới và giờ kết thúc muộn hơn trong cùng ngày.');
      end.reportValidity();
      return;
    }
    const params = new URLSearchParams({ date: date.value, start: start.value, end: end.value });
    window.location.assign('/thue-xe-co-tai-xe-ha-noi?' + params + '#dat-xe');
  };
}
