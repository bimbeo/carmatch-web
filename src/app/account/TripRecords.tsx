import { useEffect, useRef, useState } from 'react';
import { Download, FileText, Image, Printer } from 'lucide-react';
import { date, request, type Trip } from './common';

type Attachment = { id: string; kind: 'contract' | 'photo'; ext: string };
export type Handover = {
  type: string;
  at: string;
  km: number;
  fuel: number;
  signed: boolean;
  files?: Attachment[];
};
export type Payment = { type: string; out: boolean; amount: number; at: string | null };

function printRecord(trip: Trip, title: string, rows: string[][]) {
  // Build a separate print document. Never inject booking values as markup.
  const frame = document.createElement('iframe');
  frame.title = title;
  frame.style.cssText = 'position:fixed;width:1px;height:1px;opacity:0;pointer-events:none';
  document.body.appendChild(frame);
  const doc = frame.contentDocument!,
    win = frame.contentWindow!;
  doc.title = title;
  doc.documentElement.lang = 'vi';
  doc.body.style.cssText = 'font:16px/1.6 system-ui;color:#12183f;padding:32px';
  function line(tag: string, text: string) {
    const el = doc.createElement(tag);
    el.textContent = text;
    doc.body.appendChild(el);
    return el;
  }
  line('strong', 'CAR MATCH');
  line('h1', title);
  for (const [label, value] of [
    ['Chuyến', trip.code || trip.webCode || 'Chưa cập nhật'],
    ['Xe', trip.vehicle || 'Chưa cập nhật'],
    ...rows,
  ]) {
    const p = line('p', label);
    p.style.cssText =
      'display:flex;justify-content:space-between;gap:2em;border-bottom:1px solid #ddd;padding-bottom:12px';
    const b = doc.createElement('strong');
    b.textContent = value;
    p.appendChild(b);
  }
  line(
    'small',
    'Bản tra cứu từ tài khoản khách hàng. Vui lòng dùng hợp đồng hoặc hóa đơn gốc khi cần chứng từ chính thức.',
  );
  win.addEventListener('afterprint', () => frame.remove(), { once: true });
  window.setTimeout(() => frame.remove(), 120000);
  win.print();
}

function SharedAttachment({
  file,
  id,
  userId,
  index,
}: {
  file: Attachment;
  id: string;
  userId: string;
  index: number;
}) {
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState('');
  const [error, setError] = useState(false);
  const controller = useRef<AbortController | null>(null);
  useEffect(
    () => () => {
      controller.current?.abort();
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );
  const pdf = file.kind === 'contract';
  const label = (pdf ? 'hợp đồng PDF' : 'ảnh xe') + (index > 1 ? ' ' + index : '');
  const filename = (pdf ? 'hop-dong' : 'anh-xe') + '-' + index + '.' + file.ext;
  async function open() {
    if (busy) return;
    const { signal } = (controller.current = new AbortController());
    setBusy(true);
    setError(false);
    try {
      const { url } = await request<{ url: string }>('evidence', { id, file: file.id }, signal, userId);
      const response = await fetch(url, {
        signal,
        referrerPolicy: 'no-referrer',
        credentials: 'omit',
        cache: 'no-store',
      });
      if (!response.ok) throw Error();
      const blob = await response.blob();
      if (signal.aborted) return;
      if (
        !blob.size ||
        blob.size > 12582912 ||
        blob.type.split(';')[0] !==
          (pdf ? 'application/pdf' : 'image/' + (file.ext === 'jpg' ? 'jpeg' : file.ext))
      )
        throw Error();
      const src = URL.createObjectURL(blob);
      if (pdf || file.ext === 'heic') {
        const a = document.createElement('a');
        a.download = filename;
        a.href = src;
        a.click();
        window.setTimeout(() => URL.revokeObjectURL(src), 30000);
      } else setPreview(src);
    } catch {
      if (!signal.aborted) setError(true);
    } finally {
      if (!signal.aborted) setBusy(false);
    }
  }
  return (
    <div className="jr-attachment">
      <button
        type="button"
        className="text-link"
        disabled={busy}
        onClick={() => (preview ? setPreview('') : open())}
      >
        {pdf ? <FileText size={15} /> : <Image size={15} />}
        {busy ? 'Đang tải…' : preview ? 'Thu gọn' : (pdf || file.ext === 'heic' ? 'Tải ' : 'Xem ') + label}
      </button>
      {preview && (
        <>
          <a className="text-link" href={preview} download={filename}>
            <Download size={14} />
            Tải ảnh
          </a>
          <img
            src={preview}
            alt={label}
            onError={() => {
              setPreview('');
              setError(true);
            }}
          />
        </>
      )}
      {error && <p role="alert">Chưa mở được tệp. Vui lòng thử lại hoặc liên hệ Car Match.</p>}
    </div>
  );
}

export type ArchivedFile = Attachment & { stage: 'pickup' | 'return' | 'contract' };
export function ArchivedFiles({ files, id, userId }: { files: ArchivedFile[]; id: string; userId: string }) {
  return (
    <>
      {(
        [
          ['pickup', 'Ảnh khi nhận xe'],
          ['return', 'Ảnh khi trả xe'],
          ['contract', 'Hợp đồng đã ký'],
        ] as const
      ).map(([stage, title]) => {
        const group = files.filter((f) => f.stage === stage);
        return group.length ? (
          <section key={stage} className="jr-record">
            <strong>{title}</strong>
            {group.map((file, index) => (
              <SharedAttachment key={file.id} file={file} id={id} userId={userId} index={index + 1} />
            ))}
          </section>
        ) : null;
      })}
    </>
  );
}

export function HandoverRecord({ trip, h, userId }: { trip: Trip; h: Handover; userId: string }) {
  const title = h.type === 'pickup' ? 'Nhận xe' : 'Trả xe';
  const km = h.km != null ? h.km.toLocaleString('vi-VN') + ' km' : '—';
  const fuel = h.fuel != null ? h.fuel + '%' : '—';
  return (
    <section className="jr-record">
      <div className="jr-line">
        <span>
          <b>{title}</b>
          <small>{date(h.at)}</small>
        </span>
        <span>
          {km}
          <small>Nhiên liệu {fuel}</small>
        </span>
      </div>
      <div className="jr-tools">
        <button
          type="button"
          className="text-link"
          onClick={() =>
            printRecord(trip, 'Bàn giao · ' + title, [
              ['Thời gian', date(h.at)],
              ['Đồng hồ công tơ mét', km],
              ['Nhiên liệu', fuel],
              ...(h.signed ? [['Hợp đồng', 'Đã ghi nhận ký']] : []),
            ])
          }
        >
          <Printer size={15} />
          In bản tóm tắt
        </button>
        {h.files?.map((file, i, files) => (
          <SharedAttachment
            key={file.id}
            file={file}
            id={trip.id}
            userId={userId}
            index={files.slice(0, i + 1).filter((f) => f.kind === file.kind).length}
          />
        ))}
      </div>
    </section>
  );
}

export function PaymentHistory({
  trip,
  ledger,
  types,
  money,
}: {
  trip: Trip;
  ledger: Payment[];
  types: Record<string, string>;
  money: (n: number) => string;
}) {
  if (!ledger.length) return null;
  const deposits = ledger.filter((p) => p.type === 'security_deposit');
  const held = deposits.reduce((sum, p) => sum + (p.out ? -p.amount : p.amount), 0);
  return (
    <section className="jr-record">
      {deposits.some((p) => !p.out) && held >= 0 && (
        <div className="jr-next">
          <strong>{held === 0 ? 'Đã hoàn đủ cọc bảo đảm' : 'Cọc bảo đảm chưa hoàn · ' + money(held)}</strong>
          <p>Tính theo các giao dịch cọc bảo đảm đã xác nhận, tách riêng với cọc giữ lịch.</p>
        </div>
      )}
      <h4>Giao dịch đã xác nhận</h4>
      {ledger.map((p, i) => {
        const title = p.out
          ? p.type === 'security_deposit'
            ? 'Hoàn cọc bảo đảm'
            : 'Hoàn tiền'
          : types[p.type];
        return (
          <div key={i} className="jr-line">
            <span>
              {title}
              <small>{p.at ? date(p.at) : 'Chưa có ngày thanh toán'}</small>
            </span>
            <span>
              {money(p.amount)}
              {p.at && (
                <small>
                  <button
                    type="button"
                    className="text-link"
                    aria-label={'In xác nhận ' + title}
                    onClick={() =>
                      printRecord(trip, 'Xác nhận giao dịch', [
                        ['Khoản mục', title],
                        ['Thời gian', date(p.at || undefined)],
                        [p.out ? 'Car Match đã hoàn' : 'Car Match đã thu', money(p.amount)],
                      ])
                    }
                  >
                    <Printer size={14} />
                    In xác nhận
                  </button>
                </small>
              )}
            </span>
          </div>
        );
      })}
    </section>
  );
}
