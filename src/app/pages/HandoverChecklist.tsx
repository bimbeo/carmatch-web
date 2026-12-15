import { useEffect, useState } from 'react';
import { ArrowRight, Download, RotateCcw } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useSEO } from '@/hooks/useSEO';
import { trackCtaClick } from '@/lib/analytics';
import guide from '@/data/handoverChecklist.json';

const storageKey = 'cm:handover:v1';
const count = guide.groups.reduce((sum, group) => sum + group.items.length, 0);
const ids = guide.groups.flatMap((group, g) => group.items.map((_, i) => g + '-' + i));

export default function HandoverChecklist() {
  useSEO({ title: guide.title, description: guide.description, canonical: 'https://www.carmatch.vn' + guide.path });
  const [checked, setChecked] = useState<string[]>([]);
  const [saved, setSaved] = useState(true);
  const [reset, setReset] = useState(false);
  useEffect(() => {
    try {
      const value = JSON.parse(localStorage.getItem(storageKey) || '[]');
      if (Array.isArray(value)) setChecked(ids.filter(id => value.includes(id)));
    } catch { setSaved(false); }
  }, []);

  function update(next: string[]) {
    setReset(false);
    setChecked(next);
    try {
      if (next.length) localStorage.setItem(storageKey, JSON.stringify(next));
      else localStorage.removeItem(storageKey);
      setSaved(true);
    } catch { setSaved(false); }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />
      <main id="main-content" className="mx-auto max-w-5xl px-4 pt-24 pb-16 sm:px-6 lg:pt-28">
        <nav className="mb-5 flex gap-2 text-sm text-slate-600" aria-label="Đường dẫn">
          <a href="/">Trang chủ</a> / <a href="/xe">Thuê xe tự lái</a>
        </nav>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{guide.heading}</h1>
            <p className="mt-2 text-base text-slate-600">Đánh dấu trên điện thoại hoặc in một tờ A4 để ghi số km, mức xăng hoặc pin.</p>
          </div>
          <a className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-brand-600 px-5 font-bold text-white hover:bg-brand-700" href={guide.pdf} download
            onClick={() => trackCtaClick('handover_pdf', { target_path: guide.pdf })}>
            <Download size={18} aria-hidden="true" /> Tải PDF 1 trang
          </a>
        </div>
        <div className="my-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white px-4 py-3 ring-1 ring-slate-200">
          <div className="min-w-0 flex-1">
            <p className="font-bold text-brand-700" role="status">{checked.length === count ? 'Đã kiểm tra đủ ' + count + ' mục' : 'Đã kiểm tra ' + checked.length + '/' + count + ' mục'}</p>
            <progress aria-label="Tiến độ" max={count} value={checked.length} className="mt-2 block h-2 w-full accent-emerald-600" />
          </div>
          {reset ? <div className="flex flex-wrap items-center gap-2 text-sm">
            <button className="min-h-11 rounded-lg bg-red-50 px-3 font-bold text-red-800" onClick={() => update([])}>Xóa dấu chọn</button>
            <button className="min-h-11 px-3 font-bold" onClick={() => setReset(false)}>Hủy</button>
          </div> : <button type="button" disabled={!checked.length} className="inline-flex min-h-11 items-center gap-1 px-2 text-sm font-bold text-brand-700 disabled:text-slate-500"
            onClick={() => setReset(true)}><RotateCcw size={15} aria-hidden="true" /> Làm lại</button>}
          <p className="w-full text-sm text-slate-600">{saved ? 'Dấu chọn được lưu trên trình duyệt này. Bạn tự giữ ảnh và biên bản.' : 'Trình duyệt không lưu được dấu chọn. Hãy tải PDF để dùng sau.'}</p>
        </div>
        <div className="grid items-start gap-5 md:grid-cols-2">
          {guide.groups.map(({ label, items }, g) => (
            <section key={label} className="overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200">
              <h2 className="flex items-center justify-between bg-brand-50 px-4 py-4 text-xl font-bold text-brand-700">
                {label}<span className="text-sm">{checked.filter(id => id.startsWith(g + '-')).length}/{items.length}</span>
              </h2>
              {items.map((item, i) => {
                const id = g + '-' + i;
                const done = checked.includes(id);
                return <label key={id} className={'flex min-h-14 cursor-pointer items-start gap-3 border-t border-slate-100 px-4 py-3 text-base leading-6 ' + (done ? 'bg-emerald-50 text-emerald-900' : 'hover:bg-slate-50')}>
                  <input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-emerald-700" checked={done}
                    onChange={() => update(done ? checked.filter(other => other !== id) : [...checked, id])} />
                  {item}
                </label>;
              })}
            </section>
          ))}
        </div>
        <section className="my-6 grid items-center gap-5 rounded-2xl bg-white p-4 ring-1 ring-slate-200 sm:grid-cols-[2fr_1fr] sm:p-6">
          <div>
            <h2 className="text-xl font-bold">8 góc chụp quanh xe</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">Bắt đầu từ đầu xe, đi vòng qua phía ghế phụ. Chụp lại cùng góc khi trả để dễ so sánh.</p>
            <ol className="my-4 grid list-inside list-decimal grid-cols-2 gap-2 text-sm font-semibold">
              {guide.angles.map(angle => <li key={angle}>{angle}</li>)}
            </ol>
            <p className="text-sm leading-6">Chụp thêm bảng đồng hồ và các vết xước. Lấy số ODO lúc trả trừ số lúc nhận để đối chiếu quãng đường.</p>
          </div>
          <figure>
            <img loading="lazy" src="/tai-lieu/cop-vf5.webp" alt="Khoang hành lý phía sau VinFast VF 5 của Car Match" className="aspect-[4/3] w-full rounded-xl object-cover" />
            <figcaption className="mt-2 text-sm text-slate-600">Kiểm tra lại cốp và phụ kiện trước khi trả chìa khóa.</figcaption>
          </figure>
          <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-brand-700 underline underline-offset-4 sm:col-span-2">
            <a href="/blog/can-chup-nhung-gi-khi-nhan-xe-tu-lai">Cách chụp ảnh lúc nhận xe</a>
            <a href="/tai-lieu/mau-bien-ban-ban-giao-oto-tu-lai">Tải mẫu biên bản Word hoặc PDF</a>
            <a href="/blog/bien-ban-ban-giao-xe-thue-can-co-gi">Nội dung biên bản bàn giao</a>
          </div>
        </section>
        <div className="flex flex-wrap items-center gap-4">
          <a className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-brand-600 px-5 font-bold text-white" href="/xe"
            onClick={() => trackCtaClick('handover_fleet', { target_path: '/xe' })}>Xem xe theo lịch <ArrowRight size={18} aria-hidden="true" /></a>
          <a className="font-bold text-brand-700" href="/cong-cu/tinh-chi-phi-thue-xe-tu-lai">Tính chi phí chuyến đi</a>
        </div>
      </main>
      <Footer />
    </div>
  );
}
