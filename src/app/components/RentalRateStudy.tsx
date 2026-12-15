import rates from '@/data/rentalRateStudy.json';
import { fmtVND } from '@/lib/rentalPricing';

export const studyCars = [
  ['vinfast-vf3-2025', 'VF3 2025', 'Xe điện 4 chỗ. Kiểm tra chỗ để đồ khi có người ngồi sau.'],
  ['vinfast-vf5-2025', 'VF5 2025', 'Xe điện 5 chỗ. Xác nhận mức pin khi nhận và trả.'],
  ['toyota-raize-2022', 'Toyota Raize 2022', 'Xe xăng 5 chỗ. Tính thêm nhiên liệu cho cả hai chiều.'],
] as const;

export default function RentalRateStudy() {
  return <>
    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold">Nhận xe cuối tuần có đắt hơn?</h2>
        <a className="rounded-xl bg-brand-600 px-4 py-3 text-sm font-bold text-white" href="#gia-theo-lich">Xem giá cho ngày đi ↓</a>
      </div>
      <p className="my-3 text-sm leading-6 text-slate-600">Giá trung vị mỗi ngày theo ngày nhận xe. Số đơn nằm dưới từng mức giá.</p>
      <table className="w-full text-right text-sm tabular-nums sm:text-base">
        <caption className="sr-only">Đơn giá theo mẫu xe và ngày nhận trong tuần</caption>
        <thead><tr className="text-slate-600"><th scope="col" className="py-3 text-left">Xe</th><th scope="col">Thứ 2–6</th><th scope="col">Thứ 7 &amp; CN</th></tr></thead>
        <tbody>{[...rates.models, { name: 'Tất cả', ...rates }].map(row => (
          <tr className="border-t border-slate-200 last:bg-teal-50 last:text-teal-900" key={row.name}>
            <th scope="row" className="text-left">{row.name}</th>
            {[row.weekday, row.weekend].map((group, i) => <td key={i} className="py-3 font-semibold">
              {fmtVND(group.median)}<span className="block text-xs font-normal text-slate-600">{group.count} đơn</span>
            </td>)}
          </tr>
        ))}</tbody>
      </table>
      <p className="mt-3 text-sm leading-6 text-slate-600">Hàng cuối tính trên mọi mẫu xe đủ điều kiện, kể cả các mẫu ít đơn. Ba dòng xe phía trên có ít nhất 10 đơn mỗi nhóm ngày và từ hai xe khác nhau.</p>
    </section>
    <section className="my-6 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
      <h2 className="text-xl font-bold">Giá thuê một ngày theo tháng nhận xe</h2>
      <p className="mt-2 text-sm leading-6 text-slate-600">Mỗi tháng có cơ cấu xe khác nhau. Tháng 11 có trung vị thấp hơn tháng 8, nhưng cùng một chiếc xe chưa chắc đã giảm giá.</p>
      <ul className="my-4 space-y-3 text-sm tabular-nums">
        {rates.months.map(m => <li key={m.label} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 sm:gap-4">
          <span className="font-semibold">Tháng {m.label}<small className="block font-normal text-slate-600">{m.count} đơn</small></span>
          <span aria-hidden className="overflow-hidden rounded-full bg-slate-100">
            <span className="block h-2.5 rounded-full bg-teal-600" style={{width: ((m.median ?? 0) / 10000) + '%'}} />
          </span>
          <strong className="text-right">{m.median ? fmtVND(m.median) : 'Ít mẫu'}</strong>
        </li>)}
      </ul>
      <p className="text-sm text-slate-600">Tháng 4 tính từ ngày 15. Tháng 7 có dưới 20 đơn nên chỉ hiện số đơn.</p>
      <details className="mt-4 border-t border-slate-200 text-sm leading-6">
        <summary className="cursor-pointer py-3 font-bold text-brand-700">Car Match tính số liệu này thế nào?</summary>
        <p>Car Match tổng hợp {rates.count} đơn tự lái đã xác nhận của {rates.vehicles} xe tại sáu điểm quản lý ở Hà Nội. Ngày nhận từ 15/4 đến 30/11/2026. Mỗi đơn ghi một ngày tính phí, trả cùng ngày hoặc hôm sau và chỉ gắn với một xe. Ngày lễ vẫn tính theo thứ trong tuần.</p>
        <p className="mt-2">Chỉ lấy đơn có đơn giá dương khớp với dòng tiền thuê. Loại các bản ghi trùng xe, ngày nhận, ngày trả và đơn giá. Không cộng cọc, giao nhận, nhiên liệu, sạc hoặc phí phát sinh.</p>
        <p className="mt-2">Xếp các đơn giá từ thấp đến cao và lấy số giữa. Nếu số đơn chẵn, lấy trung bình hai số giữa. Đây là giá ghi nhận trên đơn của Car Match, chưa đối soát thanh toán và không đại diện cho toàn thị trường Hà Nội.</p>
        <p className="mt-2">Tổng hợp ngày 14/12/2026. <a className="underline" href="/blog/thue-xe-tu-lai-ha-noi-gia-bao-nhieu">Xem bảng giá hiện tại</a> hoặc <a className="underline" href="/thue-xe-thang">so gói thuê tháng</a>.</p>
      </details>
    </section>
  </>;
}
