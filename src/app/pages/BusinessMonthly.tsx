import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, Building2, CheckCircle2, Plus, Printer, X } from 'lucide-react';
import { useSEO } from '@/hooks/useSEO';
import { useVehicles } from '@/hooks/useVehicles';
import { formatPrice } from '@/data/cars';
import { SITE_PHONE, SITE_PHONE_HREF } from '@/data/siteContact';
import pages from '@/data/servicePages.json';
import { RENTAL_MONTH_OPTIONS } from '@/data/monthlyTerms.mjs';
import { trackEvent } from '@/lib/analytics';
import { fleetBudget, monthlyOptions, type FleetItem } from '@/lib/businessQuote';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { inputStyle, panelStyle, primaryStyle, ServiceFAQ, useServiceQuote } from '../components/ServiceQuote';

const page = pages.business;
const money = (price: number | null) => price ? formatPrice(price) : 'Cần báo giá';
const dateVN = (date: string) => date.split('-').reverse().join('/');

export default function BusinessMonthly() {
  useSEO({ title: page.title, description: page.description, canonical: 'https://www.carmatch.vn' + page.path });
  const { cars } = useVehicles();
  const options = monthlyOptions(cars);
  const [selection, setSelection] = useState<FleetItem[] | null>(null);
  const items = selection ?? [{ id: options[0]?.id ?? '', quantity: 1 }];
  const [months, setMonths] = useState(3);
  const [start, setStart] = useState('');
  const [area, setArea] = useState('');
  const [email, setEmail] = useState(true);
  const [error, setError] = useState('');
  const quote = useServiceQuote();
  const message = useRef<HTMLHeadingElement>(null);
  const budget = fleetBudget(options, items, months);
  const modelSummary = budget.lines.map(line => line.quantity + ' × ' + line.name).join(', ');
  const next = options.find(car => !items.some(item => item.id === car.id));
  const extra = options.find(car => car.priceMonth !== options[0]?.priceMonth);
  const exampleItems = extra ? [{ id: options[0].id, quantity: 2 }, { id: extra.id, quantity: 1 }] : [];
  const example = fleetBudget(options, exampleItems, 3);
  const disabled = !quote.ready || quote.pending || !!quote.reference;
  function update(index: number, patch: Partial<FleetItem>) {
    setSelection(items.map((item, i) => i === index ? { ...item, ...patch } : item));
  }

  useEffect(() => {
    if (quote.reference) message.current?.focus();
  }, [quote.reference]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!budget.valid || disabled) return;
    const data = new FormData(event.currentTarget);
    const read = (key: string) => String(data.get(key) ?? '').trim();
    if (!read('company') || !read('name')) return setError('Vui lòng điền tên công ty và người liên hệ.');
    if (!/^(0[1-9]\d{8}|\+[1-9]\d{7,14})$/.test(read('phone').replace(/[ ().-]/g, ''))) return setError('Kiểm tra số điện thoại, thêm mã quốc gia nếu dùng số nước ngoài.');
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(read('email'))) return setError('Kiểm tra email nhận báo giá.');
    if (start && start < new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date())) {
      return setError('Ngày nhận xe đã qua. Hãy chọn lại hoặc để trống nếu chưa có lịch.');
    }
    setError('');
    void quote.send({
      source: 'b2b', customer_type: 'business', form_type: 'monthly_business_lead', source_page: page.path,
      company_name: read('company'), name: read('name'), phone: read('phone'), email: email ? read('email') : '',
      preferred_contact_channel: email ? 'email' : 'zalo', formal_quote_required: true,
      invoice_required: data.has('invoice'), contract_sample_requested: data.has('contract'),
      quantity: String(budget.count), duration: String(months), expected_km_per_vehicle_month: 4000,
      days_plan: '30', operation_mode: 'self', scenario: 'fleet', vehicle_group: 'flex',
      vehicle_id: items.length === 1 ? items[0].id : undefined, car_model: modelSummary, building: area.trim(),
      note: [
        'Ngày nhận dự kiến: ' + (dateVN(start) || 'Chưa chốt'),
        ...budget.lines.map(line => line.quantity + ' × ' + line.name + ' · ' + money(line.unit) + '/xe/tháng'),
        'Tiền thuê dự kiến cho ' + months + ' tháng: ' + money(budget.total),
        read('note'),
      ].filter(Boolean).join('\n'),
    });
  }

  return <div className="bg-slate-50 text-[#131b3b] print:bg-white">
    <div className="print:hidden"><Navbar /></div>
    <main id="main-content" className="mx-auto max-w-6xl px-4 pb-8 pt-24 sm:px-7 lg:pt-28 print:px-12 print:pt-8">
      <a href="/thue-xe-thang" className="text-sm font-semibold text-slate-600 hover:underline print:hidden">← Bảng giá thuê xe tháng</a>
      <div className="mt-6">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-teal-700"><Building2 size={16}/>Car Match · Xe tự lái</p>
        <h1 className="mt-3 text-balance text-3xl font-extrabold tracking-tight sm:text-5xl print:text-2xl">{page.heading}</h1>
        <p className="mt-4 max-w-2xl leading-7 text-slate-700 print:hidden">Chọn tối đa 3 mẫu xe để tính ngân sách và lưu dự toán dưới dạng PDF. Car Match có thể xuất hóa đơn công ty và gửi hợp đồng mẫu theo yêu cầu.</p>
      </div>
      <div className="mt-7 grid items-start gap-6 lg:grid-cols-[1.25fr_1fr] print:block">
        <section id="du-toan" className={panelStyle + ' scroll-mt-24'}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-bold">Dự toán tiền thuê</h2>
            <button className="flex min-h-10 items-center gap-2 rounded-lg px-2 text-sm font-bold hover:bg-slate-100 disabled:opacity-50 print:hidden" disabled={!quote.ready || !budget.valid} onClick={() => {
              trackEvent('monthly_print_a4', { customer_type: 'business', scenario: 'fleet' });
              window.print();
            }}><Printer size={16} />In / Lưu PDF</button>
          </div>
          <fieldset disabled={disabled} className="mt-4 min-w-0 space-y-4 text-sm font-semibold print:hidden">
            {items.map((item, index) => <div key={index} className="rounded-2xl border border-slate-200 bg-slate-50 p-3 sm:p-4">
              <div className="flex items-center justify-between">
                <label htmlFor={'model-' + index}>Mẫu xe {index+1}</label>
                {items.length > 1 && <button className="inline-flex min-h-10 items-center gap-1 px-2 text-slate-600" aria-label={'Bỏ mẫu xe ' + (index+1)} onClick={() => setSelection(items.filter((_, i) => i !== index))}><X size={16}/>Bỏ</button>}
              </div>
              <select id={'model-' + index} className={inputStyle} value={item.id} onChange={e => update(index, { id: e.target.value })}>
                    <option value="" disabled={items.length > 1}>Nhờ tư vấn chọn xe</option>
                    {item.id && !budget.lines[index].unit && <option disabled value={item.id}>Chọn lại mẫu xe</option>}
                    {options.map(car => <option key={car.id} value={car.id} disabled={items.some(other => other !== item && other.id === car.id)}>{car.name}</option>)}
              </select>
              <div className="mt-2 grid grid-cols-[5rem_minmax(0,1fr)] items-end gap-2">
                <label>Số xe
                  <select className={inputStyle} aria-label={'Số xe mẫu ' + (index+1)} value={item.quantity} onChange={e => update(index, { quantity: Number(e.target.value) })}>
                    {Array.from({ length: 50 }, (_, i) => <option key={i}>{i+1}</option>)}
                  </select>
                </label>
                <p className="self-center pt-4 text-right font-medium text-slate-600">
                  {budget.lines[index].unit ? <>
                    {item.quantity > 1 && <span className="block text-xs">{money(budget.lines[index].unit)} × {item.quantity}</span>}
                    <strong>{money(budget.lines[index].cost)}/tháng</strong>
                  </> : 'Cần báo giá'}
                </p>
              </div>
            </div>)}
            {items.length < 3 && next && items.every(item => item.id) && budget.count < 50 &&
              <button className="inline-flex min-h-10 items-center gap-2 text-sm font-bold text-indigo-800" onClick={() => setSelection([...items, { id: next.id, quantity: 1 }])}><Plus size={17}/>Thêm mẫu xe</button>}
            <div role="group" aria-label="Thời hạn thuê">
              <p>Thời hạn thuê</p>
              <div className="mt-2 grid grid-cols-3 gap-1.5 sm:grid-cols-5">{RENTAL_MONTH_OPTIONS.map(n => <button key={n} aria-pressed={months === n} onClick={() => setMonths(n)}
                className="min-h-11 rounded-xl border border-slate-200 p-1 text-xs font-bold aria-pressed:border-[#121a44] aria-pressed:bg-[#121a44] aria-pressed:text-white sm:text-sm">{n} tháng</button>)}</div>
            </div>
          </fieldset>
          <div className="mt-5 hidden space-y-5 print:block">
            <p className="break-words">Ngày nhận dự kiến {dateVN(start) || 'chưa chốt'} · {area || 'Hà Nội'}</p>
            <table className="w-full text-left text-sm">
              <thead><tr className="border-b border-slate-300">
                <th className="py-3">Mẫu xe</th><th>Số xe</th><th className="text-right">Giá xe/tháng</th><th className="text-right">Cộng/tháng</th>
              </tr></thead>
              <tbody>{budget.lines.map(line => <tr className="border-b border-slate-200" key={line.id}>
                <td className="py-4">{line.name}</td><td>{line.quantity}</td>
                <td className="text-right">{money(line.unit)}</td><td className="text-right font-semibold">{money(line.cost)}</td>
              </tr>)}</tbody>
            </table>
          </div>
          <div className="mt-5 space-y-3 rounded-2xl bg-teal-50 p-4 text-teal-950" aria-live="polite">
            {!budget.valid ? <p role="alert">{budget.unavailable ? 'Bảng giá vừa thay đổi. Vui lòng chọn lại mẫu xe.' : 'Mỗi yêu cầu tối đa 50 xe. Vui lòng giảm số lượng hoặc gọi Car Match.'}</p> : <>
              <p className="flex flex-wrap justify-between gap-2 text-sm"><span>{budget.count} xe mỗi tháng</span><strong>{money(budget.monthly)}</strong></p>
              <p className="flex flex-wrap items-center justify-between gap-2 border-t border-teal-200 pt-3 font-bold"><span>Tổng {months} tháng</span><output className="text-2xl">{money(budget.total)}</output></p>
            </>}
          </div>
          <p className="mt-4 text-sm leading-6 text-slate-600">Mỗi xe có 4.000 km trong 30 ngày. Dự toán chỉ tính tiền thuê theo giá niêm yết. Car Match xác nhận lịch xe, thuế, cọc, phí giao xe và phí vượt km trong báo giá chính thức.</p>
          <div className="mt-7 hidden border-t border-slate-200 pt-5 text-sm print:block">
            <p className="font-bold">Dự toán tham khảo, chưa xác nhận giữ xe.</p>
            <p className="mt-2">Liên hệ Car Match để nhận báo giá và hợp đồng mẫu.</p>
            <p className="mt-1">{SITE_PHONE} · info@carmatch.vn · www.carmatch.vn</p>
          </div>
          <a className="mt-4 flex min-h-11 items-center justify-center gap-2 font-bold lg:hidden print:hidden" href="#bao-gia">Nhận báo giá chính thức <ArrowRight size={18} /></a>
        </section>
        <section id="bao-gia" className={panelStyle + ' scroll-mt-24 print:hidden'}>
          {quote.reference ? <div role="status" className="space-y-4">
            <CheckCircle2 className="text-teal-600"/>
            <h2 ref={message} tabIndex={-1} className="scroll-mt-28 text-xl font-bold">Đã nhận yêu cầu báo giá</h2>
            <p>Mã yêu cầu <strong>{quote.reference}</strong></p>
            <p>Car Match sẽ xác nhận lịch xe và gửi báo giá qua {email ? 'email' : 'Zalo'}. Xe chưa được giữ chỗ.</p>
            <button className="font-bold underline" onClick={quote.reset}>Lập yêu cầu khác</button>
          </div> : <>
            <h2 className="text-xl font-bold">Nhận báo giá chính thức</h2>
            <p className="mt-2 break-words text-sm text-slate-600">{modelSummary} · {months} tháng</p>
            <form method="post" onSubmit={submit}>
              <fieldset disabled={disabled} className="mt-5 grid min-w-0 gap-4 text-sm font-semibold">
                <label>Tên công ty<input className={inputStyle} name="company" autoComplete="organization" maxLength={180} required /></label>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label>Người liên hệ<input className={inputStyle} name="name" autoComplete="name" maxLength={120} required /></label>
                  <label>Điện thoại<input className={inputStyle} name="phone" autoComplete="tel" type="tel" maxLength={32} required /></label>
                </div>
                <label>Nhận báo giá qua<select className={inputStyle} value={email ? 'email' : 'zalo'} onChange={e => setEmail(e.target.value === 'email')}><option value="email">Email</option><option value="zalo">Zalo theo số trên</option></select></label>
                {email && <label>Email công ty<input className={inputStyle} name="email" type="email" autoComplete="email" maxLength={180} required /></label>}
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="min-w-0">Ngày nhận dự kiến<input type="date" className={inputStyle} value={start} onChange={e => setStart(e.target.value)} /></label>
                  <label>Khu vực nhận xe<input className={inputStyle} value={area} onChange={e => setArea(e.target.value)} placeholder="Ví dụ Cầu Giấy" maxLength={180} /></label>
                </div>
                <details><summary className="cursor-pointer py-1">Thêm yêu cầu về lộ trình, số km, người lái</summary>
                  <textarea name="note" aria-label="Yêu cầu thêm" className={inputStyle} maxLength={800} rows={3} /></details>
                <label className="flex items-center gap-2"><input className="size-5" type="checkbox" name="invoice" />Xuất hóa đơn công ty</label>
                <label className="flex items-center gap-2"><input className="size-5" type="checkbox" name="contract" />Gửi hợp đồng mẫu</label>
                <p className="font-normal text-slate-600">Bạn có thể bổ sung ngày và nơi nhận sau. Gửi yêu cầu để Car Match liên hệ tư vấn, chưa cần đặt cọc.</p>
                {(error || quote.failed) && <p role="alert" className="text-red-700">{error || 'Chưa xác nhận được yêu cầu. Vui lòng gửi lại cùng thông tin hoặc gọi Car Match.'}</p>}
                {!budget.valid && <a className="underline" href="#du-toan">Kiểm tra lại mẫu xe và số lượng trong dự toán</a>}
                <button type="submit" className={primaryStyle} disabled={!budget.valid}>{quote.pending ? 'Đang gửi…' : 'Gửi yêu cầu báo giá'} <ArrowRight size={18}/></button>
              </fieldset>
            </form>
          </>}
          <a className="mt-4 block text-center text-sm font-semibold underline" href={SITE_PHONE_HREF}>Gọi Car Match {SITE_PHONE}</a>
        </section>
      </div>
      <div className="print:hidden">
        {example.valid && <section className="mx-auto mt-12 max-w-3xl">
          <h2 className="text-xl font-bold">Ví dụ thuê 3 xe cho đội kinh doanh trong một quý</h2>
          <p className="mt-3 leading-7 text-slate-700">Hai nhân viên đi gặp khách mỗi ngày, nhóm còn lại dùng chung một xe. Với phương án dưới đây, công ty dự trù <strong>{money(example.monthly)}/tháng</strong>.</p>
          <ul className="mt-4 divide-y divide-slate-200">
            {example.lines.map(line => <li key={line.id} className="flex flex-wrap justify-between gap-1 py-3"><span>{line.quantity} × {line.name}</span><strong>{money(line.cost)}/tháng</strong></li>)}
            <li className="flex flex-wrap justify-between gap-1 py-3 font-bold"><span>Tiền thuê 3 tháng</span><span>{money(example.total)}</span></li>
          </ul>
          <button disabled={disabled} className="inline-flex min-h-11 items-center gap-2 font-bold text-indigo-800 disabled:hidden" onClick={() => {
            setSelection(exampleItems);
            setMonths(3);
            document.getElementById('du-toan')?.scrollIntoView();
          }}>Dùng phương án này để dự toán <ArrowRight size={16}/></button>
        </section>}
        <ServiceFAQ title="Trước khi trình duyệt hợp đồng" items={page.faq} />
        <div className="flex flex-wrap justify-center gap-6 pb-6 font-semibold underline"><a href="/thue-xe-thang">So sánh giá tháng từng mẫu xe</a><a href="/xe">Xem xe thuê theo ngày</a></div>
      </div>
    </main>
    <div className="print:hidden"><Footer /></div>
  </div>;
}
