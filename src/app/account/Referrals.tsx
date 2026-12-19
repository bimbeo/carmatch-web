import { useState } from 'react';
import {
  CarFront,
  Check,
  CheckCircle2,
  Clock3,
  Copy,
  Gift,
  Info,
  Link2,
  Send,
  Share2,
  ShieldCheck,
  UserPlus,
  Users,
  XCircle,
} from 'lucide-react';
import { Exchange } from './Exchange';
import { Modal, Support, Wait, date, useLoad } from './common';
import './referrals.css';

const stages = {
  shared: ['Đã chia sẻ', 'neutral', Send],
  registered: ['Khách đã đăng ký', 'blue', UserPlus],
  returning: ['Khách cũ · Không xét thưởng', 'neutral', CarFront],
  booked: ['Khách đã đặt xe', 'blue', CarFront],
  pending: ['Chờ hoàn tất chuyến', 'warning', Clock3],
  settling: ['Chờ đối soát thanh toán', 'warning', Clock3],
  review: ['Đang xét thưởng', 'warning', ShieldCheck],
  eligible: ['Đủ điều kiện nhận thưởng', 'success', CheckCircle2],
  paid: ['Đã nhận thưởng', 'success', Gift],
  invalid: ['Không hợp lệ', 'neutral', XCircle],
} as const;

type Entry = { status: string; created_at: string; reward_value?: number; used_at?: string | null };
type ReferralsData = { code: string | null; credit?: number; history: Entry[] };
const steps = [
  ['Gửi lời mời', 'Chia sẻ liên kết hoặc gửi mã riêng của bạn.'],
  ['Bạn bè đặt xe', 'Bạn bè mở liên kết và đặt xe trên cùng trình duyệt.'],
  ['Car Match xét thưởng', 'Chỉ xét thưởng sau khi khách mới hoàn tất chuyến đầu và thanh toán được đối soát.'],
];

function Invitations({ code }: { code: string }) {
  const link = new URL('/', window.location.origin);
  link.searchParams.set('ref', code);
  const text =
    'Mời bạn thuê xe tự lái cùng Car Match! Mở liên kết để dùng mã ' + code + ' khi đặt xe lần đầu.';
  const [message, notify] = useState('');
  const [fallback, open] = useState(false);
  const [sharing, busy] = useState(false);
  const [copied, mark] = useState('');
  async function copy(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      mark(label);
      notify('Đã sao chép ' + label + '.');
    } catch {
      notify('Hãy chọn nội dung và sao chép thủ công.');
      open(true);
    }
  }
  async function share() {
    mark('');
    notify('');
    if (!navigator.share) {
      open(true);
      return;
    }
    busy(true);
    try {
      await navigator.share({ title: 'Lời mời từ Car Match', text, url: link.href });
    } catch (err) {
      if ((err as Error).name !== 'AbortError') open(true);
      busy(false);
      return;
    }

    busy(false);
    notify('Đã chia sẻ lời mời.');
  }
  return (
    <>
      <section className="ref-hero">
        <div className="ref-copy">
          <div className="eyebrow">
            <Users size={16} />
            Car Match Referral
          </div>
          <h2>Mời bạn bè thuê xe cùng Car Match</h2>
          <p>Trình duyệt của bạn bè sẽ lưu mã trong 30 ngày kể từ khi mở liên kết.</p>
          <button className="btn" disabled={sharing} onClick={share}>
            <Share2 size={16} />
            Chia sẻ lời mời
          </button>
        </div>
        <div className="ref-code">
          <div className="eyebrow">Mã giới thiệu của bạn</div>
          <strong>{code}</strong>
          <div>
            <button className="btn btn-outline btn-small" onClick={() => copy(code, 'mã')}>
              {copied === 'mã' ? <Check size={14} /> : <Copy size={14} />}Sao chép mã
            </button>
            <button className="btn btn-outline btn-small" onClick={() => copy(link.href, 'liên kết')}>
              {copied === 'liên kết' ? <Check size={14} /> : <Link2 size={15} />}Sao chép liên kết
            </button>
          </div>
        </div>
      </section>
      {message && !fallback && (
        <div className="notice notice-info ref-message" role="status">
          {message}
        </div>
      )}
      <div className="ref-steps">
        {steps.map(([title, detail], i) => (
          <section key={title} className="card">
            <span>0{i + 1}</span>
            <div>
              <h3>{title}</h3>
              <p>{detail}</p>
            </div>
          </section>
        ))}
      </div>
      {fallback && (
        <Modal title="Chia sẻ lời mời" close={() => open(false)}>
          <div className="ref-fallback">
            <p>Sao chép lời mời để gửi qua Zalo hoặc ứng dụng nhắn tin của bạn.</p>
            <div>
              {text}
              <br />
              {link.href}
            </div>
            <button className="btn btn-primary" onClick={() => copy(text + '\n' + link.href, 'lời mời')}>
              <Copy size={15} />
              Sao chép lời mời
            </button>
            {message && <p role="status">{message}</p>}
          </div>
        </Modal>
      )}
    </>
  );
}

export function Referrals({ phone, wallet }: { phone?: string; wallet: () => void }) {
  const { data: source, error, reload } = useLoad<ReferralsData>('referrals');
  if (!source) return <Wait {...{ error, reload }} />;
  const items = source.history.map((r, i) => {
    const status = r.status === "earned" ? "eligible" : ["rejected", "cancelled"].includes(r.status) ? "invalid" : r.status;
    const stage = Object.prototype.hasOwnProperty.call(stages, status)
      ? (status as keyof typeof stages)
      : 'review';
    return { number: source.history.length - i, at: r.created_at, stage };
  });
  const value =
    source.credit ??
    source.history.reduce(
      (sum, r) => sum + (r.status === 'paid' && !r.used_at ? Number(r.reward_value) || 0 : 0),
      0,
    );
  const data = {
    total: items.length,
    items,
    registered: items.filter((t) => !['shared', 'invalid', 'returning'].includes(t.stage)).length,
    eligible: items.filter((t) => t.stage === 'eligible').length,
    paid: items.filter((t) => t.stage === 'paid').length,
  };
  return (
    <>
      {source.code ? (
        <Invitations code={source.code} />
      ) : (
        <section className="card card-pad">
          <h2>Chưa có mã giới thiệu</h2>
          <Support />
        </section>
      )}
      <section className="card card-pad ref-log">
        <div className="section-title">
          <div>
            <h2>Hoạt động giới thiệu</h2>
            <p>Trạng thái của 20 lượt mời gần nhất</p>
          </div>
          {data.total > 0 && <span className="badge badge-neutral">{data.total} hoạt động</span>}
        </div>
        {data.total > 0 ? (
          <>
            <div className="ref-counts">
              {[
                [data.registered, 'Đã đăng ký'],
                [data.eligible, 'Đủ điều kiện'],
                [data.paid, 'Đã nhận thưởng'],
              ].map(([count, label]) => (
                <div key={label}>
                  <strong>{count}</strong>
                  <span>{label}</span>
                </div>
              ))}
            </div>
            <div>
              {data.items.map(({ stage, number, at }, i) => {
                const [label, tone, Icon] = stages[stage];
                return (
                  <div className="activity-row" key={i}>
                    <span className="activity-ico">
                      <Icon size={17} />
                    </span>
                    <div>
                      <strong>
                        {number == null
                          ? 'Chia sẻ lời mời'
                          : 'Lượt giới thiệu #' + String(number).padStart(2, '0')}
                      </strong>
                      <small>{date(at)}</small>
                    </div>
                    <span className={'badge badge-' + tone}>{label}</span>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <div className="empty-state">
            <span className="empty-illustration">
              <Users />
            </span>
            <h3>Chưa có lượt giới thiệu</h3>
            <p>Khi bạn bè đặt xe bằng mã của bạn, bạn có thể theo dõi từng lượt giới thiệu tại đây.</p>
          </div>
        )}
        <Exchange phone={phone} wallet={wallet} value={value} />
      </section>
      <div className="notice notice-info ref-message">
        <Info size={16} />
        <span>
          Lượt đặt xe của khách cũ vẫn được ghi nhận. Mỗi khách mới chỉ được xét thưởng một lần. <Support />
        </span>
      </div>
    </>
  );
}
