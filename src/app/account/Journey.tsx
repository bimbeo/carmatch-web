import { useState } from 'react';
import {
  Check,
  MapPin,
  ArrowRight,
  ClipboardCopy,
  CalendarClock,
  FileCheck,
  WalletCards,
} from 'lucide-react';
import { SITE_ZALO_URL, SITE_PHONE_HREF } from '@/data/siteContact';
import { supabase } from '@/lib/supabase';
import { date, useLoad, type Trip } from './common';

import {
  ArchivedFiles,
  type ArchivedFile,
  HandoverRecord,
  PaymentHistory,
  type Handover,
  type Payment,
} from './TripRecords';
type Kind = 'reschedule' | 'extend' | 'cancel';
type Change = {
  request_type: string;
  status: string;
  estimated_adjustment_amount?: number;
  approved_adjustment_amount?: number;
  requested_pickup_at?: string;
  requested_return_at?: string;
  created_at: string;
};
type Receipt = {
  request_type: string;
  amount: number;
  status: string;
  created_at: string;
  verified_at?: string;
  expires_at?: string;
};
type Settlement = {
  status: string;
  fees?: { adjustment_type: string; amount: number }[];
  rental_total: number;
  adjustment_total: number;
  paid_in_total: number;
  paid_out_total: number;
  balance_due: number;
  settled_at?: string;
};

type Report = {
  kind: Kind | null;
  canCancel?: boolean;
  ledger?: Payment[] | null;
  archive?: ArchivedFile[];
  filesUnavailable?: boolean;
  online: boolean;
  plate?: string;
  handovers: Handover[];
  changes: Change[];
  payments: Receipt[];
  settlement?: Settlement;
  status: string;
};
const money = (v: number) => Number(v).toLocaleString('vi-VN') + 'đ';
const types: Record<string, string> = {
  extend: 'Gia hạn',
  reschedule: 'Đổi lịch',
  cancel: 'Hủy chuyến',
  customer_payment_1: 'Thanh toán lần 1',
  customer_payment_2: 'Thanh toán lần 2',
  customer_payment_3: 'Thanh toán lần 3',
  booking_deposit: 'Cọc giữ lịch',
  rental_balance: 'Tiền thuê còn lại',
  security_deposit: 'Cọc bảo đảm',
  adjustment: 'Điều chỉnh',
  refund: 'Hoàn tiền',
  reschedule_fee: 'Phí đổi lịch',
  extension_fee: 'Phí gia hạn',
  cancellation_refund: 'Hoàn tiền hủy chuyến',
  extra_km_fee: 'Phí vượt km',
  overtime_fee: 'Phí trả xe trễ',
  fuel_fee: 'Nhiên liệu',
  cleaning_fee: 'Phí vệ sinh',
  damage_fee: 'Chi phí sửa chữa',
  fine_fee: 'Tiền phạt',
  goodwill_refund: 'Hoàn tiền hỗ trợ',
  other_fee: 'Phí khác',
};
const states: Record<string, string> = {
  paid: 'Đã thanh toán',
  pending: 'Chờ xử lý',
  proof_submitted: 'Đang đối soát',
  expired: 'Hết hạn',
  cancelled: 'Đã hủy',
  refunded: 'Đã hoàn',
  approved: 'Đã duyệt',
  rejected: 'Không được duyệt',
  withdrawn: 'Đã rút',
};
function Progress({ trip: t }: { trip: Trip }) {
  const done = t.status === 'completed';
  const running = ['running', 'return_due'].includes(t.status);
  const confirmed = ['confirmed', 'assigned', 'pickup_due'].includes(t.status);
  const index = done ? (t.settlement === 'settled' ? 3 : 2) : running ? 1 : confirmed ? 0 : -1;
  if (t.status === 'cancelled' || t.past) return null;
  return (
    <ol className="jr-steps" aria-label="Tiến trình chuyến thuê">
      {['Xác nhận', 'Nhận xe', 'Trả xe', 'Quyết toán'].map((s, i) => (
        <li
          key={s}
          className={i <= index ? 'jr-done' : ''}
          aria-current={i === index + 1 ? 'step' : undefined}
        >
          <span>{i <= index ? <Check size={13} aria-label="Hoàn thành" /> : i + 1}</span>
          {s}
        </li>
      ))}
    </ol>
  );
}

function Contact({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="jr-contact">
      <p>{text}</p>
      <button
        type="button"
        className="text-link"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
          } catch {
            setCopied(false);
          }
        }}
      >
        <ClipboardCopy size={14} />
        {copied ? 'Đã sao chép' : 'Sao chép lời nhắn'}
      </button>
      <a className="btn btn-light btn-small" target="_blank" rel="noopener noreferrer" href={SITE_ZALO_URL}>
        Mở Zalo để gửi <ArrowRight size={14} />
      </a>
    </div>
  );
}
function ChangeForm({
  trip,
  kind,
  online,
  userId,
  reload,
}: {
  trip: Trip;
  kind: Kind;
  online: boolean;
  userId: string;
  reload: () => void;
}) {
  const [pickup, start] = useState(''),
    [end, finish] = useState(''),
    [reason, explain] = useState('');
  const [busy, wait] = useState(false),
    [message, notice] = useState(''),
    [draft, prepare] = useState('');
  const reschedule = kind === 'reschedule';
  const cancel = kind === 'cancel';
  const [expanded, setExpanded] = useState(!cancel);
  const [confirmCancel, confirm] = useState(false);
  const title = cancel ? 'Yêu cầu hủy chuyến' : reschedule ? 'Đổi lịch nhận và trả xe' : 'Gia hạn thuê xe';
  const instant = (s: string) => s + ':00+07:00';
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    const until = Date.parse(instant(end)),
      from = reschedule ? Date.parse(instant(pickup)) : Date.parse(trip.end || '');
    if (cancel && !confirmCancel) return;
    if (!cancel && !(until > from && until > Date.now() && (!reschedule || from > Date.now()))) {
      notice(
        reschedule
          ? 'Chọn ngày nhận trong tương lai, trước giờ trả.'
          : 'Chọn giờ trả mới sau giờ trả hiện tại và sau thời điểm này.',
      );
      return;
    }
    if (reason.trim().length < 5) {
      notice('Vui lòng ghi lý do từ 5 ký tự.');
      return;
    }
    notice('');
    if (!online) {
      prepare(
        'Chào Car Match, tôi muốn ' +
          (cancel ? 'hủy' : reschedule ? 'đổi lịch' : 'gia hạn') +
          ' chuyến ' +
          (trip.code || trip.webCode || trip.vehicle || date(trip.start, true)) +
          '. ' +
          (reschedule ? 'Nhận xe lúc ' + date(instant(pickup)) + ', ' : '') +
          (cancel ? '' : 'Trả xe lúc ' + date(instant(end)) + '. ') +
          'Lý do: ' +
          reason.trim(),
      );
      return;
    }
    wait(true);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session || session.user.id !== userId) throw new Error();
      const response = await fetch(
        '/api/customer-discount?account07=change&id=' + encodeURIComponent(trip.id),
        {
          method: 'POST',
          headers: { Authorization: 'Bearer ' + session.access_token, 'Content-Type': 'application/json' },
          body: JSON.stringify(cancel ? { kind, confirmCancel, reason } : { kind, pickup, end, reason }),
        },
      );
      const result = await response.json();
      if (!response.ok || !result.pending) {
        notice(result.error || 'Chưa xác nhận được yêu cầu. Vui lòng tải lại chuyến.');
        return;
      }
      reload();
    } catch {
      notice('Chưa xác nhận được kết quả. Kiểm tra trạng thái trước khi gửi lại.');
    } finally {
      wait(false);
    }
  }
  return (
    <details
      className="jr-box"
      onToggle={(e) => {
        if (cancel) setExpanded(e.currentTarget.open);
      }}
    >
      <summary className={cancel ? 'jr-cancel' : undefined}>
        <CalendarClock size={17} />
        {title}
      </summary>
      {expanded && (
        <form
          onSubmit={submit}
          onChange={() => {
            prepare('');
            notice('');
          }}
        >
          {cancel ? (
            <p>
              Car Match cần duyệt yêu cầu hủy. Lịch hiện tại vẫn được giữ và tiền cọc sẽ được xử lý theo thỏa
              thuận.
            </p>
          ) : (
            <p>
              Giờ Việt Nam. Lịch hiện tại vẫn có hiệu lực cho đến khi Car Match xác nhận lịch mới và chi phí
              phát sinh.
            </p>
          )}
          {reschedule && (
            <label>
              Nhận xe mới
              <input required type="datetime-local" value={pickup} onChange={(e) => start(e.target.value)} />
            </label>
          )}
          {!cancel && (
            <label>
              Trả xe mới
              <input required type="datetime-local" value={end} onChange={(e) => finish(e.target.value)} />
            </label>
          )}
          <label>
            Lý do
            <textarea
              rows={2}
              value={reason}
              required
              minLength={5}
              maxLength={500}
              onChange={(e) => explain(e.target.value)}
            />
          </label>
          {cancel && (
            <label className="jr-confirm">
              <input
                type="checkbox"
                required
                checked={confirmCancel}
                onChange={(e) => confirm(e.target.checked)}
              />
              Tôi xác nhận muốn yêu cầu hủy chuyến{' '}
              {trip.code || trip.webCode || trip.vehicle || date(trip.start, true)}.
            </label>
          )}
          {message && <p role="alert">{message}</p>}
          {!online && (
            <p>Chuyến này cần nhân viên xác nhận qua Zalo. Sao chép lời nhắn và gửi cho Car Match.</p>
          )}
          {draft ? (
            <Contact text={draft} />
          ) : (
            <button disabled={busy} className="btn btn-primary btn-small">
              {busy
                ? 'Đang gửi…'
                : online
                  ? cancel
                    ? 'Gửi yêu cầu hủy'
                    : 'Gửi yêu cầu'
                  : 'Soạn lời nhắn Zalo'}
            </button>
          )}
        </form>
      )}
    </details>
  );
}
function Finance({ data, trip, reload }: { data: Report; trip: Trip; reload: () => void }) {
  const s = data.settlement;
  if (!s && !data.payments.length && !data.ledger?.length && data.ledger !== null) return null;
  return (
    <details className="jr-box" open={!!s}>
      <summary>
        <WalletCards size={17} />
        Thanh toán và quyết toán
      </summary>
      {s && (
        <dl>
          {[
            ['Tiền thuê', s.rental_total],
            ...(s.fees?.length
              ? s.fees.map((fee) => [types[fee.adjustment_type] || 'Điều chỉnh', fee.amount])
              : [['Điều chỉnh', s.adjustment_total]]),
            ['Tổng chi phí', Number(s.rental_total) + Number(s.adjustment_total)],
            ['Đã thu', s.paid_in_total],
            ['Đã hoàn', s.paid_out_total],
            [
              s.status === 'settled' ? 'Đã quyết toán' : s.balance_due < 0 ? 'Chờ hoàn tiền' : 'Còn phải trả',
              Math.abs(s.balance_due),
            ],
          ].map(([k, v], i) => (
            <div key={i}>
              <dt>{k}</dt>
              <dd>{money(Number(v))}</dd>
            </div>
          ))}
        </dl>
      )}
      {s?.status === 'refund_due' && (
        <p>
          Khoản hoàn đang chờ xử lý. Khi Car Match xác nhận đã chuyển tiền, giao dịch sẽ xuất hiện bên dưới.
        </p>
      )}
      {s?.status === 'pending_collection' && s.balance_due > 0 && (
        <Contact
          text={
            'Tôi muốn đối chiếu và thanh toán ' +
            money(s.balance_due) +
            ' còn lại của chuyến ' +
            (trip.code || trip.webCode || trip.vehicle || date(trip.start, true)) +
            '.'
          }
        />
      )}
      {data.ledger === null ? (
        <button className="text-link" onClick={reload}>
          Tải lại giao dịch
        </button>
      ) : (
        <PaymentHistory trip={trip} ledger={data.ledger || []} types={types} money={money} />
      )}
      {data.payments.length > 0 && <h4>Yêu cầu thanh toán</h4>}
      {data.payments.map((p, i) => (
        <div className="jr-line" key={i}>
          <span>
            {types[p.request_type] || 'Thanh toán'}
            <small>{date(p.verified_at || p.created_at)}</small>
          </span>
          <span>
            {money(p.amount)}
            <small>
              {p.status === 'pending' && p.expires_at && Date.parse(p.expires_at) <= Date.now()
                ? 'Hết hạn'
                : states[p.status] || 'Đang xử lý'}
            </small>
          </span>
        </div>
      ))}
    </details>
  );
}
export function Journey({ trip, userId }: { trip: Trip; userId: string }) {
  const { data, error, reload } = useLoad<Report>('journey', { id: trip.id });
  const active = ['return_due', 'running'].includes(trip.status);
  const location = active ? trip.dropoff : trip.pickup;
  const pending = data?.changes.some((c) => c.status === 'pending');
  const before = !trip.past && ['confirmed', 'assigned', 'pickup_due'].includes(trip.status);
  const hasContract = data?.archive?.some((file) => file.kind === 'contract');
  const signed = data?.handovers.find((h) => h.signed);
  return (
    <section className="jr">
      <Progress trip={trip} />
      {(active || before) && (
        <div className="jr-next">
          <strong>
            {active ? 'Chuẩn bị trả xe' : 'Chuẩn bị nhận xe'}
            {data?.plate ? ' · ' + data.plate : ''}
          </strong>
          <p>
            {active
              ? 'Kiểm tra tư trang, nhiên liệu và cùng nhân viên xác nhận hiện trạng xe.'
              : 'Mang căn cước, bằng lái còn hiệu lực và tài sản bảo đảm theo thỏa thuận.'}
          </p>
          <div>
            {location && (
              <a
                className="text-link"
                href={'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(location)}
                target="_blank"
                rel="noreferrer"
              >
                <MapPin size={14} />
                {active ? 'Điểm trả xe' : 'Điểm nhận xe'}
              </a>
            )}
            <a className="text-link" href={SITE_PHONE_HREF}>
              Gọi Car Match
            </a>
          </div>
        </div>
      )}
      {error ? (
        <button className="text-link" onClick={reload}>
          Tải lại thông tin chuyến
        </button>
      ) : !data ? (
        <p role="status">Đang kiểm tra thông tin chuyến…</p>
      ) : (
        <>
          {data.changes.map((c, i) => (
            <div key={i} className="jr-line" role="status">
              <span>
                {types[c.request_type] || 'Điều chỉnh lịch'}
                <small>
                  {c.request_type === 'reschedule' && date(c.requested_pickup_at) + ' → '}
                  {c.requested_return_at ? date(c.requested_return_at) : date(c.created_at)}
                </small>
              </span>
              <span>
                {c.status === 'pending' ? 'Chờ duyệt' : states[c.status]}
                {c.status === 'pending' &&
                  c.request_type !== 'cancel' &&
                  !!Number(c.estimated_adjustment_amount) && (
                    <small>Dự kiến {money(Number(c.estimated_adjustment_amount))}</small>
                  )}
                {c.status === 'approved' && c.approved_adjustment_amount != null && (
                  <small>Điều chỉnh {money(c.approved_adjustment_amount)}</small>
                )}
              </span>
            </div>
          ))}
          {pending && <p>Lịch cũ vẫn có hiệu lực trong khi chờ duyệt.</p>}
          {data.kind && !pending && data.status === trip.status && (
            <>
              <ChangeForm trip={trip} kind={data.kind} online={data.online} userId={userId} reload={reload} />
              {data.canCancel && (
                <ChangeForm trip={trip} kind="cancel" online={data.online} userId={userId} reload={reload} />
              )}
            </>
          )}
          {(!!data.archive?.length ||
            data.filesUnavailable ||
            data.handovers.length > 0 ||
            active ||
            trip.status === 'completed') && (
            <details className="jr-box">
              <summary>
                <FileCheck size={17} />
                Bàn giao và hợp đồng
              </summary>
              {data.archive?.length ? (
                <ArchivedFiles files={data.archive} id={trip.id} userId={userId} />
              ) : null}
              {data.handovers.map((h) => (
                <HandoverRecord trip={trip} userId={userId} h={h} key={h.type} />
              ))}
              {!hasContract && !data.filesUnavailable && (
                <p>
                  {signed
                    ? 'Nhân viên đã ghi nhận ký hợp đồng khi giao xe.'
                    : 'Chưa có xác nhận ký hợp đồng trên hệ thống. Bạn có thể liên hệ Car Match để kiểm tra.'}
                </p>
              )}
              {data.filesUnavailable && (
                <button className="text-link" onClick={reload}>
                  Tải lại hồ sơ bàn giao
                </button>
              )}
              {!hasContract && !signed?.files?.some((file) => file.kind === 'contract') && (
                <Contact
                  text={
                    'Tôi muốn nhận bản sao hợp đồng chuyến ' +
                    (trip.code || trip.vehicle) +
                    ' ngày ' +
                    date(trip.start, true) +
                    '.'
                  }
                />
              )}
            </details>
          )}
          <Finance trip={trip} data={data} reload={reload} />
        </>
      )}
    </section>
  );
}
