import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Eye,
  FileText,
  IdCard,
  LockKeyhole,
  RefreshCw,
  ShieldCheck,
  Upload,
  UserCheck,
} from 'lucide-react';

import { date, Support, useLoad, Wait } from './common';
import './documents.css';

const slots = {
  cccd_front: ['Căn cước công dân', 'Mặt trước'],
  cccd_back: ['Căn cước công dân', 'Mặt sau'],
  gplx: ['Giấy phép lái xe', 'Mặt trước'],
  gplx_back: ['Giấy phép lái xe', 'Mặt sau'],
  other: ['Giấy tờ bổ sung', 'Theo yêu cầu của Car Match'],
};
type Slot = keyof typeof slots;
const statuses = {
  empty: ['Chưa tải lên', 'neutral', AlertCircle],
  pending: ['Chờ xác minh', 'warning', Clock3],
  approved: ['Đã xác minh', 'success', CheckCircle2],
  rejected: ['Cần bổ sung', 'danger', AlertCircle],
  expired: ['Hết hạn', 'danger', CalendarDays],
  uploaded: ['Đã tải lên', 'blue', CheckCircle2],
} as const;
type Doc = { id: string; type: Slot; created: string; expires: string | null; state: keyof typeof statuses };
const slotName = (s: Slot) => slots[s].join(' · ');
export function DocumentProgress({ open }: { open: () => void }) {
  const { data, error } = useLoad<{ documents: Doc[] }>('documents');
  const sides = Object.keys(slots).filter((type) => type !== 'other');
  const count = sides.filter((type) =>
    data?.documents.some(
      (doc) => doc.type === type && ['pending', 'approved', 'uploaded'].includes(doc.state),
    ),
  ).length;
  return (
    <button type="button" className="card card-pad doc-progress" onClick={open}>
      <span>
        <strong>Hồ sơ thuê xe</strong>
        <FileText size={17} />
      </span>
      {data ? (
        <>
          <progress aria-label="Số mặt giấy tờ đã tải lên" value={count} max={sides.length} />
          <span>
            Đã tải lên {count}/{sides.length} mặt giấy tờ <b>Xem hồ sơ</b>
          </span>
        </>
      ) : (
        <small>{error ? 'Mở giấy tờ để kiểm tra' : 'Đang tải thông tin…'}</small>
      )}
    </button>
  );
}

export function Documents() {
  const { data, error, reload } = useLoad<{ documents: Doc[] }>('documents');
  if (!data) return <Wait {...{ error, reload }} />;
  const items = (Object.keys(slots) as Slot[]).filter(
    (s) => data.documents.some((d) => d.type === s) || !['other', 'gplx_back'].includes(s),
  );
  return (
    <div className="documents">
      <div className="notice notice-info">
        <LockKeyhole size={17} />
        Trạng thái hồ sơ từ Car Match. Mở phần quản lý giấy tờ để xem ảnh hoặc bổ sung hồ sơ.
      </div>
      <div className="doc-grid">
        {items.map((slot) => {
          const row = data.documents.find((d) => d.type === slot);
          const [label, tone, StatusIcon] = statuses[row?.state || 'empty'] || statuses.uploaded;
          const Icon = slot.startsWith('cccd') ? IdCard : FileText;
          const [title, side] = slots[slot];
          return (
            <section className="card doc-card" aria-label={slotName(slot)} key={slot}>
              <div className="doc-top">
                <span className="doc-icon">
                  <Icon size={22} />
                </span>
                <div>
                  <h2>{title}</h2>
                  <p>{side}</p>
                </div>
                <span className={'badge badge-' + tone}>
                  <StatusIcon size={13} />
                  {label}
                </span>
              </div>
              <div className="doc-info">
                {row ? (
                  <>
                    <span>
                      Ngày tải lên <strong>{date(row.created, true)}</strong>
                    </span>
                    {row.expires && (
                      <span>
                        Hết hạn <strong>{date(row.expires, true)}</strong>
                      </span>
                    )}
                  </>
                ) : (
                  <span>Chọn ảnh rõ nét, đủ bốn góc và không lóa sáng.</span>
                )}
              </div>
            </section>
          );
        })}
      </div>
      <div className="actions">
        <a className="btn btn-primary" href="/tai-khoan?classic=docs">
          Quản lý giấy tờ
        </a>
        <Support />
      </div>
    </div>
  );
}
