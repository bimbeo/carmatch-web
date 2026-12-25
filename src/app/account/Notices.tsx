import { useState } from 'react';
import { Bell, ArrowRight, Award } from 'lucide-react';
import { Modal, useLoad, date, type Dashboard, type Trip } from './common';
import type { RequestList } from './WebRequests';

type Target = 'trips' | 'docs' | 'help' | 'offers' | 'points';
type Notice = { key: string; title: string; detail: string; tab: Target; trip?: Trip };
type Change = { booking_id: string; request_type: string; status: string; created_at: string };
type Doc = { type: string; state: string; expires?: string; created: string };
function seen(key: string): string[] {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}
export function Notices({
  data,
  requests,
  userId,
  go,
  open,
}: {
  data: Dashboard;
  requests?: RequestList;
  userId: string;
  go: (tab: Target) => void;
  open: (trip: Trip) => void;
}) {
  const { data: docs } = useLoad<{ documents: Doc[] }>('documents');
  const { data: changes } = useLoad<{ items: Change[] }>('changes');
  const storage = 'cm-notices-v1-' + userId;
  const [read, setRead] = useState(() => seen(storage));
  const [visible, toggle] = useState(false);
  const notices: Notice[] = [];
  for (const row of requests?.items || []) {
    const status = row.expires && row.expires <= Date.now() ? 'expired' : row.state;
    const title = {
      deposit: 'Còn thời gian đặt cọc',
      proof: 'Đang đối soát tiền cọc',
      checking: 'Đang kiểm tra lịch xe',
      expired: 'Hết thời gian giữ xe',
      review: 'Yêu cầu đang xử lý',
      closed: 'Yêu cầu đã đóng',
      confirmed: 'Đã xác nhận yêu cầu',
    }[status];
    notices.push({
      key: row.code + status,
      title,
      detail: [row.vehicle, row.code].filter(Boolean).join(' · '),
      tab: 'trips',
    });
  }
  const current = data.current;
  if (current) {
    const active = ['running', 'return_due'].includes(current.status);
    const payment = current.payment;
    const title = active
      ? 'Lịch trả xe'
      : payment === 'proof_submitted'
        ? 'Đang kiểm tra chứng từ'
        : payment === 'paid'
          ? 'Đã nhận cọc'
          : current.status === 'pending_deposit'
            ? 'Chờ đặt cọc'
            : 'Lịch nhận xe';
    const time = active ? current.end : current.start;
    notices.push({
      key: [current.id, current.status, time, payment].join('.'),
      title,
      detail: [current.vehicle, date(time)].join(' · '),
      tab: 'trips',
      trip: current,
    });
  }
  for (const c of changes?.items || []) {
    const trip = data.trips.find((t) => t.id === c.booking_id);
    const action =
      c.request_type === 'extend' ? 'Gia hạn' : c.request_type === 'cancel' ? 'Hủy chuyến' : 'Đổi lịch';
    const state = (
      {
        pending: 'Chờ duyệt',
        approved: 'Đã duyệt',
        rejected: 'Không được duyệt',
        withdrawn: 'Đã rút',
      } as Record<string, string>
    )[c.status];
    if (state)
      notices.push({
        key: c.booking_id + c.created_at + c.status,
        title: action + ' · ' + state,
        detail: [trip?.vehicle, date(c.created_at)].filter(Boolean).join(' · '),
        tab: 'trips',
        trip,
      });
  }
  for (const [type, label] of [
    ['cccd_front', 'Căn cước mặt trước'],
    ['cccd_back', 'Căn cước mặt sau'],
    ['gplx', 'Bằng lái xe'],
  ]) {
    const d = docs?.documents.find((row) => row.type === type);
    const expiry = d?.expires ? Date.parse(d.expires + 'T23:59:59+07:00') : Infinity;
    const issue =
      d?.state === 'expired' || expiry < Date.now()
        ? 'đã hết hạn'
        : d?.state === 'rejected'
          ? 'cần bổ sung'
          : expiry < Date.now() + 30 * 86400000
            ? 'sắp hết hạn'
            : '';
    if (issue && d)
      notices.push({
        key: type + d.created + issue,
        title: label + ' ' + issue,
        detail: 'Kiểm tra lại hồ sơ thuê xe.',
        tab: 'docs',
      });
  }
  for (const t of data.trips) {
    if (t.settlement === 'refund_due' || t.settlement === 'pending_collection')
      notices.push({
        key: t.id + t.settlement,
        title: t.settlement === 'refund_due' ? 'Chờ hoàn tiền' : 'Còn khoản cần thanh toán',
        detail: [t.vehicle, t.code].join(' · '),
        tab: 'trips',
        trip: t,
      });
  }
  const unread = notices.filter((n) => !read.includes(n.key));
  function mark(items: Notice[]) {
    const next = [...new Set([...items.map((n) => n.key), ...read])].slice(0, 100);
    setRead(next);
    try {
      localStorage.setItem(storage, JSON.stringify(next));
    } catch {
      /* Continue in memory. */
    }
  }
  return (
    <>
      <button
        className="jr-bell icon-btn"
        aria-label={'Thông báo, ' + unread.length + ' chưa đọc'}
        onClick={() => toggle(true)}
      >
        <Bell size={18} />
        {unread.length > 0 && <b>{unread.length > 9 ? '9+' : unread.length}</b>}
      </button>
      {visible && (
        <Modal title="Thông báo" close={() => toggle(false)}>
          {unread.length > 0 && (
            <button className="text-link" onClick={() => mark(notices)}>
              Đánh dấu tất cả đã đọc
            </button>
          )}
          {!notices.length && <p>Chưa có thông báo mới.</p>}
          {notices.map((n) => (
            <button
              key={n.key}
              className={'jr-notice ' + (read.includes(n.key) ? '' : 'jr-new')}
              onClick={() => {
                mark([n]);
                toggle(false);
                if (n.trip) open(n.trip);
                else go(n.tab);
              }}
            >
              <span>
                <strong>{n.title}</strong>
                <small>{n.detail}</small>
              </span>
              <ArrowRight size={15} />
            </button>
          ))}
        </Modal>
      )}
    </>
  );
}
export function MemberCard({ data, go }: { data: Dashboard; go: (key: Target) => void }) {
  const member = data.member;
  if (!member) return null;
  const label = (
    {
      vip: 'Thành viên VIP',
      returning: 'Khách thân thiết',
      new: 'Thành viên mới',
      lead: 'Thành viên',
    } as Record<string, string>
  )[member.tier];
  if (!label) return null;
  return (
    <section className="card card-pad jr-member">
      <strong>
        <Award size={19} />
        {label}
      </strong>
      <p>
        {member.discount > 0
          ? 'Ưu đãi theo hạng ' +
            member.discount.toLocaleString('vi-VN') +
            'đ. Khi đặt xe, hệ thống sẽ so sánh với mã giảm giá để chọn mức tốt hơn.'
          : 'Theo dõi điểm tích lũy và các ưu đãi dành cho bạn.'}
      </p>
      <div>
        <button className="text-link" onClick={() => go('points')}>
          Điểm thưởng →
        </button>
        <button className="text-link" onClick={() => go('offers')}>
          Ví ưu đãi →
        </button>
      </div>
    </section>
  );
}
