import { useState } from 'react';
import { ArrowRight, Copy, Ticket } from 'lucide-react';
import { date, Modal, useLoad, useRefreshBenefits, Wait } from './common';
import { supabase } from '@/lib/supabase';
import './member.css';

const money = (n: number) => n.toLocaleString('vi-VN') + 'đ';
type Code = { code: string; value: number; end?: string; status: 'available' | 'used' | 'expired' };
type ExchangeProps = {
  phone?: string;
  points?: number;
  value: number;
  wallet: () => void;
};
export function Exchange(props: ExchangeProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="text-link exchange-link" onClick={() => setOpen(true)}>
        {props.points == null ? 'Quản lý ưu đãi giới thiệu' : 'Đổi điểm và xem mã đã đổi'}{' '}
        <ArrowRight size={15} />
      </button>
      {open && <ExchangeDialog {...props} close={() => setOpen(false)} />}
    </>
  );
}

function ExchangeDialog({ phone, points, value, wallet, close }: ExchangeProps & { close: () => void }) {
  const referral = points == null;
  const { data, error, reload } = useLoad<{ items: Code[] }>('wallet');
  const refresh = useRefreshBenefits();
  const [issued, issue] = useState<Code>();
  const [busy, wait] = useState(false);
  const [notice, show] = useState('');
  const [confirm, ask] = useState(false);
  const codes = (data?.items || []).filter((item) => item.code.startsWith(referral ? 'REF-' : 'PTS-'));
  if (issued && !codes.some((v) => v.code === issued.code)) codes.unshift(issued);
  async function exchange() {
    if (!phone || value <= 0 || busy || issued) return;
    wait(true);
    show('');
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) throw Error();
      const response = await fetch('/api/customer-discount', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + session.access_token, 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, action: referral ? 'redeem-referral' : 'redeem' }),
      });
      const result = await response.json();
      if (!response.ok || !result.code) throw Error();
      issue({ code: result.code, value: result.discount_value, end: result.expires_at, status: 'available' });
      show('Đã đổi thành công. Mã mới đã được thêm vào ví ưu đãi.');
      refresh();
    } catch {
      show('Chưa xác nhận được giao dịch. Hãy kiểm tra ví ưu đãi trước khi thử lại.');
      ask(false);
    } finally {
      wait(false);
    }
  }
  return (
    <Modal
      title={referral ? 'Quản lý ưu đãi giới thiệu' : 'Đổi điểm và xem mã đã đổi'}
      close={close}
      busy={busy}
    >
      <div className="exchange-panel stack">
        {!issued && (
          <div className="exchange-summary stack">
            <h3>{referral ? 'Thưởng có thể đổi' : points.toLocaleString('vi-VN') + ' điểm có thể đổi'}</h3>
            {value > 0 && phone ? (
              <>
                <p>
                  {confirm
                    ? 'Xác nhận đổi toàn bộ phần thưởng khả dụng thành một mã giảm giá '
                    : 'Đổi thành một mã giảm giá '}
                  <strong>{money(value)}</strong>
                  {confirm ? '?' : '.'}
                </p>
                <div className="actions">
                  {confirm && (
                    <button className="btn btn-light" disabled={busy} onClick={() => ask(false)}>
                      Hủy
                    </button>
                  )}
                  <button
                    className="btn btn-primary"
                    disabled={busy}
                    onClick={() => (confirm ? void exchange() : ask(true))}
                  >
                    {busy ? 'Đang đổi…' : confirm ? 'Xác nhận đổi' : referral ? 'Đổi thưởng' : 'Đổi điểm'}
                  </button>
                </div>
              </>
            ) : (
              <p>
                {!phone
                  ? 'Cần liên kết số điện thoại để đổi thưởng.'
                  : referral
                    ? 'Chưa có thưởng giới thiệu có thể đổi.'
                    : 'Bạn chưa đủ điểm hoặc chưa có mức quy đổi.'}
              </p>
            )}
          </div>
        )}
        {notice && (
          <div role="status" className="notice notice-info">
            {notice}
          </div>
        )}
        <h3>Mã đã đổi</h3>
        {!data && !issued ? (
          <Wait error={error} reload={reload} />
        ) : !codes.length ? (
          <p>Chưa có mã đã đổi.</p>
        ) : (
          codes.map((v) => (
            <div className="activity-row" key={v.code}>
              <span className="activity-ico">
                <Ticket size={17} />
              </span>
              <div>
                <strong>{v.code}</strong>
                <small>
                  {money(v.value)} ·{' '}
                  {v.status === 'used'
                    ? 'Đã sử dụng'
                    : v.status === 'expired'
                      ? 'Hết hạn'
                      : v.end
                        ? 'Hạn dùng ' + date(v.end, true)
                        : 'Có thể sử dụng'}
                </small>
              </div>
              {v.status === 'available' && (
                <button
                  className="text-link"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(v.code);
                      show('Đã sao chép mã ' + v.code);
                    } catch {
                      show('Hãy chọn mã và sao chép thủ công.');
                    }
                  }}
                >
                  <Copy size={14} /> Sao chép
                </button>
              )}
            </div>
          ))
        )}
        <button className="text-link" disabled={busy} onClick={wallet}>
          Xem ví ưu đãi <ArrowRight size={14} />
        </button>
      </div>
    </Modal>
  );
}
