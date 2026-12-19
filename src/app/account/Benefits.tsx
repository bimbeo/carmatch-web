import { Exchange } from './Exchange';
import { useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  CarFront,
  Check,
  Coins,
  Copy,
  Gift,
  Info,
  Ticket,
  Star,
  Users,
  Clock,
  ArrowDownUp,
} from 'lucide-react';
import { date, Wait, useLoad, Support, Modal } from './common';

import './benefits.css';

const tabs = { available: 'Có thể sử dụng', used: 'Đã sử dụng', expired: 'Hết hạn' } as const;
type Status = keyof typeof tabs;
type Voucher = {
  code: string;
  title: string;
  status: Status;
  personal: boolean;
  usedAt?: string;
  type: 'percent' | 'fixed';
  value: number;
  cap?: number;
  minimum?: number;
  start?: string;
  end?: string;
  first: boolean;
  weekend: boolean;
  weekdays?: number[];
  minDays?: number;
  maxDays?: number;
  minAdvance?: number;
  maxAdvance?: number;
};
const number = (amount: number) => Number(amount).toLocaleString('vi-VN');
const money = (amount: number) => number(amount) + 'đ';
function conditions(v: Voucher) {
  const lines = [
    'Thuê xe tự lái',
    v.minimum ? 'Đơn từ ' + money(v.minimum) : 'Không yêu cầu giá trị tối thiểu',
  ];
  if (v.first) lines.push('Lần thuê đầu tiên');
  if (v.weekend) lines.push('Nhận xe cuối tuần');
  if (v.weekdays?.length)
    lines.push('Nhận xe ' + v.weekdays.map((d) => (d ? 'T' + (d + 1) : 'CN')).join(', '));
  if (v.minDays != null) lines.push('Thuê từ ' + number(v.minDays) + ' ngày');
  if (v.maxDays != null) lines.push('Thuê tối đa ' + number(v.maxDays) + ' ngày');
  if (v.minAdvance != null) lines.push('Đặt trước ít nhất ' + v.minAdvance + ' ngày');
  if (v.maxAdvance != null) lines.push('Đặt trước tối đa ' + v.maxAdvance + ' ngày');
  return lines.join(' · ');
}

function Coupon({ v, reload }: { v: Voucher; reload: () => void }) {
  const [feedback, setFeedback] = useState('');

  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(v.code);
      setCopied(true);
      setFeedback('');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setFeedback('Hãy chọn và sao chép mã thủ công.');
    }
  }
  const active = v.status === 'available';
  return (
    <article className={'card coupon ' + v.status}>
      <div className="coupon-head">
        <span className="eyebrow">
          <Ticket size={16} />
          {v.personal ? 'Dành riêng cho bạn' : 'Car Match'}
        </span>
        <span
          className={
            'badge ' + (active ? 'badge-success' : v.status === 'expired' ? 'badge-warning' : 'badge-neutral')
          }
        >
          {tabs[v.status]}
        </span>
      </div>
      <div className="coupon-value">
        {v.type === 'percent' ? number(v.value) + '%' : money(v.value)}
        {v.cap != null && <small>Tối đa {money(v.cap)}</small>}
      </div>
      <h2>{v.title || 'Ưu đãi thuê xe'}</h2>
      <p>{conditions(v)}</p>
      <div className="coupon-time">
        <CalendarDays size={14} />
        {v.start ? 'Từ ' + date(v.start, true) + ' · ' : ''}
        {v.end ? 'Hạn dùng ' + date(v.end) : 'Không giới hạn thời gian'}
      </div>
      <div className="coupon-code">
        <code>{v.code}</code>
        {active ? (
          <button onClick={copy} className="text-link" aria-live="polite">
            {copied ? (
              <>
                <Check size={15} />
                Đã sao chép
              </>
            ) : (
              <>
                <Copy size={14} />
                Sao chép
              </>
            )}
          </button>
        ) : v.usedAt ? (
          <small>Đã dùng {date(v.usedAt, true)}</small>
        ) : null}
      </div>
      {active && (
        <a className="btn btn-primary" href="/xe">
          Chọn xe <ArrowRight size={15} />
        </a>
      )}
      {feedback && (
        <p role="alert">
          {feedback}{' '}
          <button className="text-link" onClick={reload}>
            Tải lại ví
          </button>
        </p>
      )}
    </article>
  );
}

export function Wallet() {
  const { data, error, reload } = useLoad<{ items: Voucher[] }>('wallet');
  const [tab, select] = useState<Status>('available');
  if (!data) return <Wait {...{ error, reload }} />;
  const items = data.items.filter((v) => v.status === tab);
  return (
    <>
      <div className="filter-row wallet-tabs" role="group" aria-label="Trạng thái voucher">
        {(Object.keys(tabs) as Status[]).map((key) => (
          <button
            key={key}
            aria-pressed={key === tab}
            className={'filter-chip ' + (key === tab ? 'active' : '')}
            onClick={() => select(key)}
          >
            {tabs[key]} <span>{data.items.filter((v) => v.status === key).length}</span>
          </button>
        ))}
      </div>
      {items.length ? (
        <div className="coupon-grid">
          {items.map((v) => (
            <Coupon key={v.code} {...{ v, reload }} />
          ))}
        </div>
      ) : (
        <section className="card empty-state">
          <span className="empty-illustration">
            <Ticket />
          </span>
          <h3>
            {tab === 'available'
              ? 'Chưa có ưu đãi khả dụng'
              : tab === 'expired'
                ? 'Chưa có voucher hết hạn'
                : 'Bạn chưa sử dụng voucher nào'}
          </h3>
          <p>
            {!data.items.length
              ? 'Hiện tại bạn chưa có voucher. Car Match sẽ cập nhật những ưu đãi dành cho bạn tại đây.'
              : tab === 'available'
                ? 'Hãy quay lại sau để xem chương trình mới.'
                : 'Các mã phù hợp sẽ xuất hiện tại đây.'}
          </p>
          {tab !== 'available' && (
            <button className="text-link" onClick={() => select('available')}>
              Xem mã có thể sử dụng <ArrowRight size={14} />
            </button>
          )}
        </section>
      )}
      {tab === 'available' && !!items.length && (
        <section className="card wallet-guide">
          <span className="stat-icon">
            <Info size={18} />
          </span>
          <div>
            <h3>Cách dùng voucher</h3>
            <p>
              Sao chép mã trước khi chọn xe. Dán mã vào ô ưu đãi và kiểm tra tổng tiền được giảm trước khi gửi
              yêu cầu.
            </p>
          </div>
        </section>
      )}
    </>
  );
}

const actions = {
  earn: ['Điểm từ chuyến thuê', CarFront],
  redeem: ['Đổi voucher', Ticket],
  referral_bonus: ['Thưởng giới thiệu', Users],
  manual_adjust: ['Điều chỉnh điểm', ArrowDownUp],
  expire: ['Điểm hết hạn', Clock],
  review: ['Thưởng đánh giá', Star],
} as const;
type RewardsInfo = {
  balance: number | null;
  available: number | null;
  rate: number | null;
  exchange: { block: number; value: number } | null;
  total: number;
  pageSize: number;
  history: {
    id: string;
    type: keyof typeof actions;
    description?: string;
    booking?: string;
    at: string;
    points: number;
  }[];
};
export function Rewards({ wallet, phone }: { wallet: () => void; phone?: string }) {
  const [page, change] = useState(0);
  const [show, info] = useState(false);
  const { data, error, reload } = useLoad<RewardsInfo>('rewards', { page });
  if (!data) return <Wait {...{ error, reload }} />;
  if (data.balance == null)
    return (
      <section className="card empty-state">
        <span className="empty-illustration">
          <Coins />
        </span>
        <h3>Điểm thưởng chưa kích hoạt</h3>
        <p>Car Match sẽ cập nhật chính sách và lịch sử tích điểm tại đây khi chương trình bắt đầu.</p>
        <Exchange phone={phone} points={0} value={0} wallet={wallet} />
        <button className="text-link" onClick={wallet}>
          Xem ví ưu đãi <ArrowRight size={14} />
        </button>
      </section>
    );
  const exchange = data.exchange;
  return (
    <>
      <section className="points-hero">
        <div>
          <div className="eyebrow">Số dư điểm thưởng</div>
          <h2>
            {number(data.balance)} <span>điểm</span>
          </h2>
          <p>
            {data.available == null ? (
              'Chưa có mức quy đổi'
            ) : (
              <>
                <strong>{number(data.available)} điểm</strong> có thể sử dụng theo mức quy đổi
              </>
            )}
          </p>
        </div>
        <button className="btn" onClick={() => info(true)}>
          <Info size={15} />
          Cách tính điểm
        </button>
      </section>
      <div className="dashboard-grid">
        <section className="card card-pad rewards-log">
          <div className="section-title">
            <div>
              <h2>Lịch sử điểm thưởng</h2>
              <p>Các giao dịch cộng và trừ điểm</p>
            </div>
            <span className="badge badge-neutral">{data.total} giao dịch</span>
          </div>
          {!data.history.length && (
            <div className="empty-state">
              <span className="empty-illustration">
                <Coins />
              </span>
              <h3>Chưa có giao dịch điểm</h3>
              <p>Điểm sẽ hiển thị sau khi chuyến thuê đủ điều kiện và thanh toán đã được đối soát.</p>
            </div>
          )}
          <div>
            {data.history.map((line) => {
              const [title, Icon] = actions[line.type] || ['Giao dịch điểm', Coins];
              return (
                <div className="activity-row" key={line.id}>
                  <div className="activity-ico">
                    <Icon size={16} />
                  </div>
                  <div>
                    <strong>{title}</strong>
                    {line.description && <p>{line.description}</p>}
                    <small>
                      {date(line.at)}
                      {line.booking ? ' · ' + line.booking : ''}
                    </small>
                  </div>
                  <span className={'amount ' + (line.points > 0 ? 'credit' : 'debit')}>
                    {line.points > 0 ? '+' : ''}
                    {number(line.points)}
                  </span>
                </div>
              );
            })}
          </div>
          {(page > 0 || data.total > data.pageSize) && (
            <div className="reward-pages">
              <button className="btn btn-light btn-small" disabled={!page} onClick={() => change(page - 1)}>
                Trang trước
              </button>
              <span>
                {page + 1} / {Math.ceil(data.total / data.pageSize)}
              </span>
              <button
                className="btn btn-light btn-small"
                disabled={(page + 1) * data.pageSize >= data.total}
                onClick={() => change(page + 1)}
              >
                Trang sau
              </button>
            </div>
          )}
        </section>
        <div className="right-stack">
          <aside className="card card-pad reward-details">
            <span className="stat-icon amber">
              <Gift size={19} />
            </span>
            <h2>Đổi điểm lấy voucher</h2>
            <p>
              {exchange
                ? 'Mỗi ' +
                  number(exchange.block) +
                  ' điểm tương ứng với voucher ' +
                  money(exchange.value) +
                  '. '
                : 'Chưa có mức quy đổi. '}
              Bạn có thể xem lại các mã đã đổi.
            </p>
            <Exchange
              phone={phone}
              points={data.available ?? 0}
              value={
                exchange && exchange.block > 0
                  ? Math.floor((data.available ?? 0) / exchange.block) * exchange.value
                  : 0
              }
              wallet={wallet}
            />
          </aside>
          <aside className="card card-pad reward-details">
            <h2>Cần kiểm tra giao dịch?</h2>
            <p>Gửi mã chuyến và thời gian giao dịch để Car Match đối chiếu số điểm cho bạn.</p>
            <Support />
          </aside>
        </div>
      </div>
      {show && (
        <Modal title="Cách tính điểm" close={() => info(false)}>
          <div className="reward-details">
            <h2>Tích điểm sau chuyến đi</h2>
            <p>
              {data.rate
                ? 'Mỗi 10.000đ tiền thuê đủ điều kiện được cộng ' + number(data.rate) + ' điểm. '
                : ''}
              Điểm được ghi nhận sau khi hoàn thành chuyến thuê và đối soát thanh toán. Tiền cọc hoàn lại
              không được tính điểm.
            </p>
            <h2>Số điểm có thể sử dụng</h2>
            <p>
              {exchange
                ? 'Điểm được tính theo từng nhóm ' +
                  number(exchange.block) +
                  ' điểm. Phần dư vẫn nằm trong số dư của bạn.'
                : 'Car Match chưa công bố mức quy đổi.'}
            </p>
            <button className="btn btn-primary" onClick={() => info(false)}>
              Đã hiểu
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
