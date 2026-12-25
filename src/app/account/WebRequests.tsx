import { useEffect, useState } from 'react';
import { CalendarDays, MapPin, QrCode, RefreshCw, Upload } from 'lucide-react';
import { BANK_ACCOUNT, BANK_ID, BANK_NAME, BANK_QR_ENABLED, buildVietQR } from '@/lib/bookingBank';
import { uploadBookingPaymentProof, validatePaymentProof } from '@/lib/bookingPaymentProof';
import { Modal, Support, date, request } from './common';
import { Thumb } from './Trips';
import './requests.css';

const labels = {
  checking: 'Đang kiểm tra lịch xe',
  deposit: 'Chờ đặt cọc',
  expired: 'Đã hết thời gian giữ xe',
  review: 'Đang xử lý',
  proof: 'Đã gửi ảnh · Chờ đối soát',
  confirmed: 'Đã xác nhận đặt xe',
  closed: 'Yêu cầu đã đóng',
};
type WebRequest = {
  code: string;
  state: keyof typeof labels;
  vehicle: string | null;
  pickup?: string;
  schedule?: string;
  created: string;
  total: number | null;
  deposit: number | null;
  expires: number | null;
};
export type RequestList = { items: WebRequest[]; links: Record<string, string>; serverTime: number };
type Owner = { userId: string; phone?: string };
const currency = (amount: number) => amount.toLocaleString('vi-VN') + 'đ';
function schedule(value?: string) {
  const parts = value?.match(/^(\d{4})-(\d\d)-(\d\d) (\d{1,2}:\d\d) → (\d{4})-(\d\d)-(\d\d) (\d{1,2}:\d\d)$/);
  if (!parts) return value;
  const [, y, m, d, start, yr, mo, day, end] = parts;
  const from = [d, m, y].join('/'),
    to = [day, mo, yr].join('/');
  const hours = start.padStart(5, '0') + ' – ' + end.padStart(5, '0');
  return from === to
    ? from + ' · ' + hours
    : start.padStart(5, '0') + ' ' + from + ' → ' + end.padStart(5, '0') + ' ' + to;
}

const note = {
  checking: 'Car Match đang kiểm tra lịch với đối tác. Bạn chưa cần chuyển tiền.',
  deposit: 'Chưa có thông tin chuyển khoản. Hãy liên hệ Car Match để kiểm tra.',
  expired:
    'Vui lòng xác nhận lại lịch xe với Car Match trước khi chuyển tiền. Nếu đã chuyển, hãy gửi chứng từ qua Zalo.',
  review: 'Car Match đang xử lý yêu cầu. Vui lòng chờ xác nhận trước khi thanh toán.',
  proof: 'Car Match đã nhận ảnh chuyển khoản và đang kiểm tra giao dịch. Bạn không cần chuyển thêm tiền.',
  confirmed: 'Car Match đã xác nhận yêu cầu đặt xe. Liên hệ Car Match nếu cần kiểm tra tiền cọc.',
  closed: 'Yêu cầu này đã đóng. Vui lòng liên hệ Car Match nếu bạn đã chuyển khoản.',
};

function Instructions({
  item,
  owner,
  done,
  setBusy,
  busy,
}: {
  item: WebRequest;
  owner: Owner;
  done: () => void;
  setBusy: (v: boolean) => void;
  busy: boolean;
}) {
  const [file, setFile] = useState<File>();
  const [error, fail] = useState('');
  const [qrFailed, setQrFailed] = useState(false);
  const [copied, copy] = useState(false);
  const memo = 'DATXE ' + item.code;
  const amount = item.deposit!;
  async function submit() {
    if (!file || busy || !owner.phone) return;
    setBusy(true);
    fail('');
    try {
      await uploadBookingPaymentProof(item.code, owner.phone, file, { userId: owner.userId, amount });
      done();
    } catch (e) {
      fail(e instanceof Error ? e.message : 'Chưa gửi được ảnh. Hãy kiểm tra lại đơn.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="wr-pay">
      <strong>Cọc giữ lịch {currency(amount)}</strong>
      <p>Giữ xe đến {date(new Date(item.expires!).toISOString())} (giờ Việt Nam).</p>
      {!qrFailed && (
        <img
          className="wr-qr"
          alt="Mã VietQR đặt cọc"
          referrerPolicy="no-referrer"
          src={buildVietQR(amount, memo)}
          onError={() => setQrFailed(true)}
        />
      )}
      {qrFailed && <p>Chưa tải được QR. Bạn có thể chuyển khoản theo thông tin bên dưới.</p>}
      <dl>
        <div>
          <dt>Ngân hàng</dt>
          <dd>
            {BANK_ID} · {BANK_ACCOUNT}
          </dd>
        </div>
        <div>
          <dt>Chủ tài khoản</dt>
          <dd>{BANK_NAME}</dd>
        </div>
        <div>
          <dt>Nội dung</dt>
          <dd>{memo}</dd>
        </div>
      </dl>
      <button
        className="text-link"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(memo);
            copy(true);
          } catch {
            fail('Hãy sao chép thủ công nội dung chuyển khoản ở trên.');
          }
        }}
      >
        {copied ? 'Đã sao chép' : 'Sao chép nội dung chuyển khoản'}
      </button>
      <label>
        Đã chuyển khoản? Gửi ảnh biên lai
        <span className="wr-file">
          {file ? file.name : 'Chọn ảnh chuyển khoản'}
          <input
            type="file"
            accept=".jpeg,.jpg,.png,.webp,.heic"
            disabled={busy}
            onChange={(e) => {
              const chosen = e.target.files?.[0];
              const reason = chosen && validatePaymentProof(chosen);
              setFile(reason ? undefined : chosen);
              fail(reason || '');
            }}
          />
        </span>
      </label>
      <small>JPG, PNG, WEBP hoặc HEIC · Tối đa 8 MB</small>
      {error && <p role="alert">{error}</p>}
      <button className="btn btn-primary" disabled={busy || !file} onClick={submit}>
        <Upload size={16} />
        {busy ? 'Đang gửi…' : 'Gửi ảnh chuyển khoản'}
      </button>
    </div>
  );
}

function RequestDetail({
  code,
  owner,
  close,
  refresh,
}: {
  code: string;
  owner: Owner;
  close: () => void;
  refresh: () => void;
}) {
  const [item, setItem] = useState<WebRequest>();
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [attempt, retry] = useState(0);
  // Check the authoritative hold on open, after returning from a bank app, and during a long visit.
  useEffect(() => {
    if (sent || busy) return;
    let controller: AbortController | undefined;
    let expiry: number | undefined;
    const check = async () => {
      controller?.abort();
      controller = new AbortController();
      const { signal } = controller;
      const start = performance.now();
      try {
        const data = await request<RequestList>('requests', { ref: code }, signal, owner.userId);
        if (signal.aborted) return;
        clearTimeout(expiry);
        const next = data.items.find((i) => i.code === code);
        setItem(next);
        setMessage(next ? '' : 'Yêu cầu đã thay đổi. Hãy kiểm tra danh sách chuyến đi.');
        if (next?.state === 'deposit' && next.expires) {
          const remaining = next.expires - data.serverTime - (performance.now() - start);
          expiry = window.setTimeout(() => setItem({ ...next, state: 'expired' }), Math.max(0, remaining));
        }
      } catch {
        if (!signal.aborted) {
          clearTimeout(expiry);
          setItem(undefined);
          setMessage('Chưa kiểm tra được trạng thái cọc.');
        }
      }
    };
    void check();
    const interval = window.setInterval(check, 30000);
    window.addEventListener('focus', check);
    return () => {
      controller?.abort();
      clearInterval(interval);
      clearTimeout(expiry);
      window.removeEventListener('focus', check);
    };
  }, [code, owner.userId, attempt, busy, sent]);
  return (
    <Modal title="Yêu cầu đặt xe" busy={busy} close={close}>
      <div className="wr-detail">
        {item ? (
          <>
            <div>
              <h3>{item.vehicle || 'Xe tự lái'}</h3>
              <small>{item.code}</small>
            </div>
            <p>
              {schedule(item.schedule)}
              <br />
              {item.pickup}
            </p>
            {item.total != null && (
              <div className="wr-price">
                Tổng dự kiến <strong>{currency(item.total)}</strong>
              </div>
            )}
            {item.state === 'deposit' && BANK_QR_ENABLED && owner.phone && item.deposit && item.expires ? (
              <Instructions
                key={item.code + String(item.deposit)}
                item={item}
                owner={owner}
                busy={busy}
                setBusy={setBusy}
                done={() => {
                  setSent(true);
                  setItem({ ...item, state: 'proof' });
                  refresh();
                }}
              />
            ) : (
              <div className="wr-note" role="status">
                <strong>{labels[item.state]}</strong>
                <p>{note[item.state]}</p>
              </div>
            )}
          </>
        ) : (
          <p role="status">{message || 'Đang kiểm tra yêu cầu…'}</p>
        )}
        {message && (
          <button className="text-link" onClick={() => retry((n) => n + 1)}>
            Kiểm tra lại
          </button>
        )}
        <Support />
      </div>
    </Modal>
  );
}

export function WebRequests({
  data,
  error,
  reload,
  owner,
  all,
  header,
}: {
  data?: RequestList;
  error?: string;
  reload: () => void;
  owner: Owner;
  all?: () => void;
  header?: (item: WebRequest | undefined, show: () => void, pay: boolean) => React.ReactNode;
}) {
  const [selected, select] = useState('');
  const [expanded, expand] = useState(false);
  const [expired, expire] = useState(0);
  useEffect(() => {
    if (!data) return;
    const start = performance.now();
    const timers = data.items.flatMap((i) =>
      i.expires && i.expires > data.serverTime
        ? [
            window.setTimeout(
              () => expire(data.serverTime + performance.now() - start + 500),
              i.expires - data.serverTime,
            ),
          ]
        : [],
    );
    return () => timers.forEach(clearTimeout);
  }, [data]);
  const rows = (data?.items || []).map((i) =>
    i.expires && i.expires <= Math.max(expired, Date.now()) ? { ...i, state: 'expired' as const } : i,
  );
  const current = rows
    .filter((i) => !['closed', 'expired', 'confirmed'].includes(i.state))
    .sort((a, b) => (a.expires ?? Infinity) - (b.expires ?? Infinity));
  const visible = all ? current.slice(0, 1) : expanded ? rows : rows.slice(0, 3);
  return (
    <>
      {header?.(
        current[0],
        () => {
          if (current[0]) select(current[0].code);
        },
        current[0]?.state === 'deposit' && BANK_QR_ENABLED,
      )}
      {(error || visible.length > 0) && (
        <section className="card card-pad wr-panel">
          <div className="section-title">
            <h2>Yêu cầu đặt xe {all ? 'đang xử lý' : 'trên website'}</h2>
            <button className="text-link" onClick={reload} aria-label="Cập nhật yêu cầu đặt xe">
              <RefreshCw size={16} />
            </button>
          </div>
          {error && <p role="alert">Chưa tải được yêu cầu đặt xe. Vui lòng thử lại.</p>}
          {visible.map((i) => {
            const pay = i.state === 'deposit' && BANK_QR_ENABLED;
            return (
              <article key={i.code} className="wr-row">
                <Thumb
                  trip={{ id: i.code, code: i.code, vehicle: i.vehicle, status: i.state, start: i.created }}
                />
                <div className="wr-info">
                  <h3>{i.vehicle || 'Xe tự lái'}</h3>
                  <small>{i.code}</small>
                  {i.schedule && (
                    <p>
                      <CalendarDays size={14} />
                      {schedule(i.schedule)}
                    </p>
                  )}
                  {i.pickup && (
                    <p>
                      <MapPin size={14} />
                      {i.pickup}
                    </p>
                  )}
                </div>
                <div className="wr-action">
                  <span className={'badge ' + (i.state === 'deposit' ? 'badge-warning' : 'badge-neutral')}>
                    {labels[i.state]}
                  </span>
                  {pay && i.expires && <small>Giữ xe đến {date(new Date(i.expires).toISOString())}</small>}
                  {i.total != null && (
                    <span>
                      Tổng dự kiến <b>{currency(i.total)}</b>
                    </span>
                  )}
                  <button
                    className={'btn btn-small ' + (pay ? 'btn-primary' : 'btn-light')}
                    onClick={() => select(i.code)}
                  >
                    {pay ? (
                      <>
                        <QrCode size={15} />
                        Cọc giữ lịch {currency(i.deposit!)}
                      </>
                    ) : (
                      'Xem yêu cầu'
                    )}
                  </button>
                </div>
              </article>
            );
          })}
          {all && (
            <button className="text-link" onClick={all}>
              Xem tất cả yêu cầu và chuyến đi →
            </button>
          )}
          {!all && rows.length > 3 && (
            <button className="text-link" onClick={() => expand(!expanded)}>
              {expanded ? 'Thu gọn' : 'Xem thêm yêu cầu'}
            </button>
          )}
        </section>
      )}
      {selected && (
        <RequestDetail
          code={selected}
          owner={owner}
          close={() => {
            select('');
            reload();
          }}
          refresh={reload}
        />
      )}
    </>
  );
}
