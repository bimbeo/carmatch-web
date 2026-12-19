import { useState, useRef, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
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
  Upload,
} from 'lucide-react';

import { request, Modal, date, Support, useLoad, Wait } from './common';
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
  renew: ['Cần cập nhật', 'warning', CalendarDays],
  expired: ['Hết hạn', 'danger', CalendarDays],
  uploaded: ['Đã tải lên', 'blue', CheckCircle2],
} as const;
export type Doc = {
  hint?: string;
  id: string;
  type: Slot;
  created: string;
  expires: string | null;
  state: keyof typeof statuses;
};
const slotName = (s: Slot) => slots[s].join(' · ');
const required: Slot[] = ['cccd_front', 'cccd_back', 'gplx'];
const formats = new Map([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
  ['image/heic', 'heic'],
  ['application/pdf', 'pdf'],
]);
function expiresBefore(doc: Doc | undefined, pickup?: string) {
  if (!pickup || !doc?.expires || doc.state === 'expired') return false;
  const start = Date.parse(pickup);
  if (!Number.isFinite(start)) return false;
  return doc.expires < new Date(start + 7 * 3600000).toISOString().slice(0, 10);
}
export function documentCheck(rows: Doc[], pickup?: string) {
  const latest = required.map((slot) => rows.find((d) => d.type === slot));
  const missing = latest.some(
    (d) => !d || ['rejected', 'expired'].includes(d.state) || expiresBefore(d, pickup),
  );
  const verified = !missing && latest.every((d) => d?.state === 'approved');
  return { missing, verified };
}
function currentDocs(rows: Doc[]) {
  return required.filter((slot) => {
    const doc = rows.find((d) => d.type === slot);
    return doc && ['pending', 'approved', 'uploaded'].includes(doc.state);
  }).length;
}
export function DocumentProgress({ open }: { open: () => void }) {
  const { data, error } = useLoad<{ documents: Doc[] }>('documents');
  const count = currentDocs(data?.documents ?? []);
  return (
    <button className="card card-pad doc-progress" onClick={open}>
      <span>
        <strong>Hồ sơ thuê xe</strong>
        <FileText size={18} />
      </span>
      {data ? (
        <>
          <progress aria-label="Giấy tờ đã gửi" value={count} max={required.length} />
          <span>
            Đã gửi {count}/{required.length} mục <b>Quản lý giấy tờ →</b>
          </span>
        </>
      ) : (
        <small>{error ? 'Kiểm tra hồ sơ' : 'Đang tải…'}</small>
      )}
    </button>
  );
}

async function sessionFor(userId: string) {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session || session.user.id !== userId) throw Error('Phiên đăng nhập đã thay đổi.');
  return session;
}

function Viewer({ row, userId, close }: { row: Doc; userId: string; close: () => void }) {
  const [ext, setExt] = useState('bin');
  const [src, setSrc] = useState('');
  const [error, fail] = useState(false);
  const [image, isImage] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    let url = '';
    async function show() {
      const { file } = await request<{ file: string }>('document', { id: row.id }, controller.signal, userId);
      await sessionFor(userId);
      const { data, error } = await supabase.storage.from('customer-documents').download(userId + '/' + file);
      if (error || !data) throw Error();
      if (controller.signal.aborted) return;
      const inline = ['image/jpeg', 'image/png', 'image/webp'].includes(data.type);
      isImage(inline);
      setExt(formats.get(data.type) || 'bin');
      url = URL.createObjectURL(inline ? data : new Blob([data], { type: 'application/octet-stream' }));
      setSrc(url);
    }
    show().catch(() => {
      if (!controller.signal.aborted) fail(true);
    });
    return () => {
      controller.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [row.id, userId]);
  return (
    <Modal title={slotName(row.type)} close={close}>
      <div className="doc-preview">
        {error ? (
          <>
            <p role="alert">Không thể mở tệp này. Vui lòng liên hệ Car Match để kiểm tra.</p>
            <Support />
          </>
        ) : src ? (
          <>
            {image ? (
              <img src={src} alt={slotName(row.type)} onError={() => isImage(false)} />
            ) : (
              <p>Tải tệp về thiết bị để xem.</p>
            )}
            <a className="btn btn-light" href={src} download={row.type + '.' + ext}>
              Tải về
            </a>
          </>
        ) : (
          <p role="status">Đang mở giấy tờ…</p>
        )}
      </div>
    </Modal>
  );
}

type Owner = { userId: string; phone?: string };
function UploadDialog({
  slot,
  replace,
  userId,
  phone,
  close,
  saved,
}: Owner & { slot: Slot; replace: boolean; close: () => void; saved: () => void }) {
  const [file, choose] = useState<File>();
  const [busy, setBusy] = useState(false);
  const [error, fail] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState('');
  useEffect(() => {
    if (!file || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setPreview('');
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  async function send() {
    if (!file || busy || !phone || !required.includes(slot)) return;
    setBusy(true);
    fail('');
    try {
      const session = await sessionFor(userId);
      const path = userId + '/' + slot + '-' + crypto.randomUUID() + '.' + formats.get(file.type);
      const { error } = await supabase.storage
        .from('customer-documents')
        .upload(path, file, { contentType: file.type, upsert: false });
      if (error) throw Error();
      const result = await fetch('/api/customer-discount', {
        method: 'POST',
        cache: 'no-store',
        headers: { Authorization: 'Bearer ' + session.access_token, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'submit-document',
          phone,
          file_url: path,
          file_name: file.name,
          doc_type: slot,
          title: slotName(slot),
        }),
      });
      if (!result.ok || !(await result.json()).doc_id) throw Error();
      saved();
    } catch {
      fail('Chưa xác nhận được kết quả. Hãy kiểm tra hồ sơ trước khi gửi lại.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal title={(replace ? 'Thay thế · ' : 'Tải lên · ') + slotName(slot)} close={close} busy={busy}>
      <div className="doc-form">
        <input
          hidden
          ref={input}
          type="file"
          accept={[...formats.keys()].join(',')}
          onChange={(e) => {
            const f = e.currentTarget.files?.[0];
            e.currentTarget.value = '';
            if (!f) return;
            const invalid =
              !formats.has(f.type) || !f.size || f.size > 8 * 1024 * 1024 || f.name.length > 255;
            fail(invalid ? 'Chọn tệp ảnh hoặc PDF hợp lệ, tối đa 8 MB.' : '');
            choose(invalid ? undefined : f);
          }}
        />
        {preview && (
          <div className="doc-preview">
            <img src={preview} alt="Ảnh trước khi gửi" />
          </div>
        )}
        <button className="doc-picker" disabled={busy} onClick={() => input.current?.click()}>
          <Upload size={22} />
          <strong>{file ? 'Chọn tệp khác' : 'Chọn ảnh hoặc PDF'}</strong>
          <span>{file?.name || 'JPG, PNG, WebP, HEIC hoặc PDF · Tối đa 8 MB'}</span>
        </button>
        <p className="muted small">
          {replace
            ? 'Bản mới sẽ được gửi để xác minh lại.'
            : 'Kiểm tra đúng mặt giấy tờ và đủ bốn góc trước khi gửi.'}
        </p>
        {error && (
          <p className="notice doc-error" role="alert">
            {error}
          </p>
        )}
        <div className="doc-actions">
          <button disabled={busy} className="btn btn-light" onClick={close}>
            Hủy
          </button>
          <button className="btn btn-primary" disabled={busy || !file || !phone} onClick={send}>
            {busy ? 'Đang gửi…' : 'Gửi giấy tờ'}
          </button>
        </div>
      </div>
    </Modal>
  );
}

export function Documents(owner: Owner & { pickup?: string }) {
  const { data, error, reload } = useLoad<{ documents: Doc[] }>('documents');
  const [view, show] = useState<Doc>();
  const [upload, edit] = useState<Slot>();
  const [notice, setNotice] = useState('');
  if (!data) return <Wait {...{ error, reload }} />;
  const items = [
    ...required,
    ...(['gplx_back', 'other'] as Slot[]).filter((s) => data.documents.some((d) => d.type === s)),
  ];
  const count = currentDocs(data.documents);
  const check = documentCheck(data.documents, owner.pickup);
  return (
    <div className="documents">
      <div className="doc-summary card">
        <div>
          <strong>Hồ sơ thuê xe</strong>
          <p>
            {check.missing
              ? 'Cần bổ sung hoặc cập nhật giấy tờ trước khi nhận xe.'
              : check.verified
                ? 'Đã xác minh đủ 3 mục. Vui lòng mang bản gốc khi nhận xe.'
                : 'Đã gửi đủ giấy tờ. Car Match đang xác minh.'}
          </p>
        </div>
        <div>
          <b>{count} / 3 mục đã gửi</b>
          <progress aria-label="Giấy tờ đã gửi" value={count} max={3} />
        </div>
      </div>
      {notice && <p role="status">{notice}</p>}
      <div className="paper-list card">
        {items.map((slot) => {
          const row = data.documents.find((d) => d.type === slot);
          const [label, tone, StatusIcon] = row?.state === 'approved' && expiresBefore(row, owner.pickup)
            ? statuses.renew
            : statuses[row?.state || 'empty'] || statuses.uploaded;
          const Icon = slot.startsWith('cccd') ? IdCard : FileText;
          return (
            <section className="paper" key={slot} aria-label={slotName(slot)}>
              <span className="doc-icon">
                <Icon size={24} />
              </span>
              <div>
                <h2>
                  {slots[slot][0]}
                  {slot.startsWith('cccd')
                    ? ' · ' + slots[slot][1].toLowerCase()
                    : slot === 'gplx_back'
                      ? ' · mặt sau'
                      : ''}
                </h2>
                <p>
                  {row
                    ? 'Tải lên ' +
                      date(row.created, true) +
                      (row.expires ? ' · Hết hạn ' + date(row.expires, true) : '')
                    : slot === 'cccd_front'
                      ? 'Mặt có ảnh và thông tin cá nhân'
                      : slot === 'cccd_back'
                        ? 'Mặt sau của thẻ căn cước'
                        : 'Ảnh rõ số và hạng giấy phép'}
                </p>
                {row?.state === 'rejected' && (
                  <p className="account-warning">
                    {row.hint || 'Hãy chụp lại đúng mặt, đủ bốn góc và rõ chữ.'}
                  </p>
                )}
                {row?.state === 'expired' && (
                  <p className="account-warning">Vui lòng thay bằng giấy tờ còn hiệu lực.</p>
                )}
                {expiresBefore(row, owner.pickup) && (
                  <p className="account-warning">
                    Giấy tờ hết hạn trước ngày nhận xe {date(owner.pickup, true)}. Vui lòng cập nhật.
                  </p>
                )}
              </div>
              <span className={'badge badge-' + tone}>
                <StatusIcon size={13} />
                {label}
              </span>
              <div className="doc-actions">
                {row && (
                  <button className="btn btn-light" onClick={() => show(row)}>
                    <Eye size={16} />
                    Xem
                  </button>
                )}
                {required.includes(slot) && owner.phone && (
                  <button
                    className={'btn ' + (row ? 'btn-light' : 'btn-primary')}
                    onClick={() => {
                      setNotice('');
                      edit(slot);
                    }}
                  >
                    {row ? (
                      <>
                        <RefreshCw size={15} />
                        Thay thế
                      </>
                    ) : (
                      <>
                        <Upload size={16} />
                        Tải lên
                      </>
                    )}
                  </button>
                )}
              </div>
            </section>
          );
        })}
      </div>
      <div className="paper-help">
        <LockKeyhole size={18} />
        <span>Ảnh chỉ tải khi bạn bấm Xem. Hãy đóng ảnh sau khi kiểm tra.</span>
        <Support />
      </div>
      {view && <Viewer userId={owner.userId} row={view} close={() => show(undefined)} />}
      {upload && (
        <UploadDialog
          {...owner}
          slot={upload}
          replace={data.documents.some((d) => d.type === upload)}
          close={() => edit(undefined)}
          saved={() => {
            edit(undefined);
            setNotice('Đã gửi giấy tờ cho Car Match.');
            reload();
          }}
        />
      )}
    </div>
  );
}
