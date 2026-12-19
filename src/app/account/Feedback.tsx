import { useState, type FormEvent } from 'react';
import {
  Check,
  CheckCircle2,
  ClipboardCheck,
  Headphones,
  LockKeyhole,
  MessageCircle,
  PenLine,
  Star,
} from 'lucide-react';
import { date, Modal, type Trip, type Dashboard, Support, useLoad, Wait } from './common';
import { supabase } from '@/lib/supabase';
import { Thumb } from './Trips';
import './feedback.css';

type Review = {
  status?: string;
  publicSlug?: string;
  rating: number;
  criteria: string[];
  comment: string;
  version: number;
  at: string;
};
function reviewStatus(r: Review) {
  if (r.publicSlug) return 'Đã đăng';
  if (r.status === 'approved') return 'Đã duyệt';
  if (r.status === 'rejected') return 'Không được đăng';
  return r.status === 'pending' ? 'Chờ duyệt' : 'Đã gửi';
}
type Journey = Trip & { key: string; locked: boolean; feedback: Review | null };
type List = { items: Journey[]; total: number; pageSize: number; privateReviews?: boolean };
const topics = [
  'Chất lượng xe',
  'Vệ sinh xe',
  'Giao nhận đúng giờ',
  'Thái độ hỗ trợ',
  'Quy trình đặt xe',
  'Giá cả minh bạch',
];
const scores = ['Rất không hài lòng', 'Không hài lòng', 'Bình thường', 'Hài lòng', 'Rất hài lòng'];

function TripLabel({ trip }: { trip: Journey }) {
  return (
    <div className="feedback-label">
      <Thumb trip={trip} />
      <div>
        <h3>{trip.vehicle || 'Chuyến thuê xe'}</h3>
        <p>
          {trip.start && date(trip.start, true)}
          {trip.end && trip.end !== trip.start && (trip.start ? ' – ' : '') + date(trip.end, true)}
        </p>
        {trip.code && <small>{trip.code}</small>}
      </div>
    </div>
  );
}
function Rating({ value, change }: { value: number; change?: (n: number) => void }) {
  return (
    <div
      className="feedback-stars"
      role={change ? 'group' : 'img'}
      aria-label={change ? 'Chọn số sao' : value + ' trên 5 sao'}
    >
      {scores.map((text, i) => {
        const star = (
          <Star size={28} strokeWidth={1.7} aria-hidden="true" fill={i < value ? 'currentColor' : 'none'} />
        );
        return change ? (
          <button
            type="button"
            key={i}
            className={i < value ? 'lit' : ''}
            aria-label={i + 1 + ' sao'}
            aria-pressed={i + 1 === value}
            title={text}
            onClick={() => change(i + 1)}
          >
            {star}
          </button>
        ) : (
          <span key={i} className={i < value ? 'lit' : ''}>
            {star}
          </span>
        );
      })}
    </div>
  );
}
type DialogProps = {
  trip: Journey;
  account: Dashboard;
  privateReviews: boolean;
  close: (refresh: boolean) => void;
};
function ReviewDialog({ trip, account, privateReviews, close }: DialogProps) {
  const review = trip.feedback;
  const [editing, edit] = useState(!review);
  const [rating, score] = useState(review?.rating || 0);
  const [criteria, select] = useState(review?.criteria || []);
  const [comment, write] = useState(review?.comment || '');
  const [busy, wait] = useState(false);
  const [saved, finish] = useState<{ care: boolean } | null>(null);
  const [problem, fail] = useState('');
  const [stale, conflict] = useState(false);
  function toggle(topic: string) {
    select((current) =>
      current.includes(topic) ? current.filter((item) => item !== topic) : [...current, topic],
    );
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!rating || busy || stale) return;
    wait(true);
    fail('');
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) throw Error('Vui lòng đăng nhập lại.');
      const summary = [criteria.join(', '), comment.trim()].filter(Boolean).join(' — ');
      if (!privateReviews && summary.length > 1000)
        throw Error('Vui lòng rút gọn nội dung và tiêu chí xuống 1.000 ký tự.');
      const response = await fetch(privateReviews ? '/api/customer-portal' : '/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + session.access_token },
        body: JSON.stringify(
          privateReviews
            ? {
                action: 'saveFeedback',
                trip: trip.key,
                version: review?.version || 0,
                rating,
                criteria,
                comment,
              }
            : {
                booking_ref: trip.code,
                phone: account.phone,
                rating,
                comment: summary,
                reviewer_name: account.name,
              },
        ),
      });
      if (!response.ok) {
        conflict([404, 409].includes(response.status));
        throw Error(
          response.status === 409
            ? 'Đánh giá đã thay đổi. Hãy tải lại để xem.'
            : 'Không thể gửi đánh giá. Vui lòng thử lại.',
        );
      }
      const result = await response.json();
      finish({ care: !!result.care });
    } catch (e) {
      fail(
        e instanceof TypeError ? 'Không thể kết nối. Hãy kiểm tra mạng và thử lại.' : (e as Error).message,
      );
    } finally {
      wait(false);
    }
  }
  return (
    <Modal
      title={
        saved
          ? 'Đã ghi nhận phản hồi'
          : editing
            ? review
              ? 'Chỉnh sửa đánh giá'
              : 'Đánh giá chuyến đi'
            : 'Phản hồi của bạn'
      }
      close={() => close(!!saved || stale)}
      busy={busy}
    >
      {saved ? (
        <div className="feedback-saved" role="status">
          <span>
            <CheckCircle2 size={26} />
          </span>
          <h3>Cảm ơn bạn đã chia sẻ!</h3>
          <p>
            {review ? 'Car Match đã cập nhật đánh giá của bạn.' : 'Car Match đã nhận được phản hồi của bạn.'}{' '}
            {saved.care && 'Ý kiến của bạn đã được chuyển đến đội ngũ chăm sóc khách hàng để kiểm tra.'}
          </p>
          <div className="actions">
            <Support />
            <button className="btn btn-primary" onClick={() => close(true)}>
              Hoàn tất
            </button>
          </div>
        </div>
      ) : (
        <div className="review-content">
          <TripLabel trip={trip} />
          {editing ? (
            <form onSubmit={submit}>
              <fieldset disabled={busy || stale}>
                <legend>Bạn hài lòng với chuyến đi ở mức nào?</legend>
                <Rating value={rating} change={score} />
                <div className="score-hint" aria-live="polite">
                  {scores[rating - 1] || 'Chọn từ 1 đến 5 sao'}
                </div>
                <h4>Bạn muốn góp ý về điều gì?</h4>
                <div className="feedback-topics">
                  {topics.map((topic) => (
                    <button
                      type="button"
                      key={topic}
                      aria-pressed={criteria.includes(topic)}
                      onClick={() => toggle(topic)}
                    >
                      {criteria.includes(topic) && <Check size={13} />}
                      {topic}
                    </button>
                  ))}
                </div>
                <label htmlFor="feedback-comment">
                  Nhận xét <small>Không bắt buộc</small>
                </label>
                <textarea
                  id="feedback-comment"
                  rows={3}
                  maxLength={1000}
                  placeholder="Điều gì làm bạn hài lòng hoặc cần cải thiện?"
                  value={comment}
                  onChange={(e) => write(e.target.value)}
                />
                <div className="feedback-private">
                  <span>
                    <LockKeyhole size={13} />
                    {privateReviews
                      ? 'Chỉ gửi cho Car Match'
                      : 'Nhận xét có thể được đăng trên website sau khi duyệt.'}
                  </span>
                  <span>{comment.length}/1000</span>
                </div>
              </fieldset>
              {problem && (
                <div className="notice notice-warn" role="alert">
                  {problem}
                </div>
              )}
              <div className="actions">
                <button type="button" className="btn btn-light" disabled={busy} onClick={() => close(stale)}>
                  {stale ? 'Tải lại đánh giá' : 'Để sau'}
                </button>
                {!stale && (
                  <button type="submit" className="btn btn-primary" disabled={!rating || busy}>
                    {busy ? 'Đang lưu…' : review ? 'Lưu thay đổi' : 'Gửi phản hồi'}
                  </button>
                )}
              </div>
            </form>
          ) : (
            review && (
              <div className="feedback-view">
                <Rating value={review.rating} />
                <h4>{scores[review.rating - 1]}</h4>
                <div className="feedback-topics">
                  {review.criteria.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
                {review.comment && <p className="feedback-comment">{review.comment}</p>}
                <p className="feedback-private">
                  {reviewStatus(review)} · {date(review.at)}
                </p>
                {review.publicSlug && (
                  <a className="text-link" href={'/xe/' + review.publicSlug + '#reviews'}>
                    Xem đánh giá trên trang xe →
                  </a>
                )}
                {review.status === 'approved' && !review.publicSlug && (
                  <p className="feedback-private">
                    Đánh giá đã được duyệt. Chưa xác nhận được đánh giá trong danh sách công khai trên trang
                    xe.
                  </p>
                )}
                <div className="actions">
                  <Support />
                  {privateReviews && (
                    <button className="btn btn-primary" onClick={() => edit(true)}>
                      <PenLine size={14} />
                      Chỉnh sửa
                    </button>
                  )}
                </div>
              </div>
            )
          )}
        </div>
      )}
    </Modal>
  );
}
function Care({ editable }: { editable: boolean }) {
  return (
    <div className="dashboard-grid care-grid">
      <section className="card card-pad">
        <div className="section-title">
          <div>
            <h2>Chăm sóc sau chuyến đi</h2>
            <p>Car Match xử lý phản hồi của bạn như thế nào?</p>
          </div>
        </div>
        <div className="activity-row">
          <span className="activity-ico">
            <ClipboardCheck size={17} />
          </span>
          <div>
            <strong>Ghi nhận theo từng chuyến</strong>
            <small>
              {editable
                ? 'Bạn có thể xem lại và chỉnh sửa đánh giá đã gửi.'
                : 'Bạn có thể xem lại đánh giá đã gửi.'}
            </small>
          </div>
        </div>
        <div className="activity-row">
          <span className="activity-ico">
            <Headphones size={17} />
          </span>
          <div>
            <strong>Liên hệ khi cần hỗ trợ</strong>
            <small>Đội ngũ chăm sóc sẽ kiểm tra các đánh giá thấp để hỗ trợ bạn.</small>
          </div>
        </div>
      </section>
      <section className="support-card">
        <span className="support-icon">
          <MessageCircle size={19} />
        </span>
        <div>
          <h3>Trao đổi trực tiếp với Car Match</h3>
          <p>Nếu cần hỗ trợ ngay, hãy nhắn cho đội ngũ chăm sóc khách hàng qua Zalo.</p>
          <Support />
        </div>
      </section>
    </div>
  );
}
export function Feedback({
  target,
  clear,
  account,
}: {
  account: Dashboard;
  target: string | null;
  clear: () => void;
}) {
  const [page, turn] = useState(0);
  const [selected, open] = useState<string | null>(target);
  const { data, error, reload } = useLoad<List>('feedback', target === null ? { page } : { trip: target });
  const current = data?.items.find((t) => t.key === selected && !t.locked);
  function close(refresh: boolean) {
    open(null);
    if (refresh) reload();
    if (target !== null) clear();
  }
  return (
    <>
      {!data ? (
        <>
          <Wait error={error} reload={reload} />
          {error && target !== null && (
            <button className="btn btn-light feedback-back" onClick={clear}>
              Xem các chuyến có thể đánh giá
            </button>
          )}
        </>
      ) : (
        <section className="card card-pad feedback-list">
          <div className="section-title">
            <div>
              <h2>Trải nghiệm của bạn cùng Car Match</h2>
              <p>
                {data.privateReviews
                  ? 'Chọn chuyến đã hoàn tất để gửi nhận xét riêng cho Car Match.'
                  : 'Chọn chuyến đã qua ngày trả xe để đánh giá. Nhận xét có thể hiển thị trên website sau khi duyệt.'}
              </p>
            </div>
            {target !== null && (
              <button className="text-link" onClick={clear}>
                Xem tất cả
              </button>
            )}
          </div>
          {data.items.length ? (
            <div className="booking-list">
              {data.items.map((t) => (
                <article className="feedback-row" key={t.key}>
                  <TripLabel trip={t} />
                  <div className="feedback-badge">
                    {t.locked ? (
                      <span className="badge badge-neutral">Đã có đánh giá</span>
                    ) : t.feedback ? (
                      <span
                        className={
                          'badge badge-' +
                          (t.feedback.status === 'pending'
                            ? 'warning'
                            : t.feedback.status === 'rejected'
                              ? 'neutral'
                              : 'success')
                        }
                      >
                        <Star size={12} fill="currentColor" />
                        {t.feedback.rating}/5 · {reviewStatus(t.feedback)}
                      </span>
                    ) : (
                      <span className="badge badge-warning">Chưa đánh giá</span>
                    )}
                  </div>
                  {t.locked ? (
                    <Support />
                  ) : (
                    <button
                      className={'btn btn-small ' + (t.feedback ? 'btn-light' : 'btn-primary')}
                      onClick={() => open(t.key)}
                    >
                      {t.feedback ? 'Xem phản hồi' : 'Đánh giá chuyến đi'}
                    </button>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <span className="empty-illustration">
                <Star size={24} />
              </span>
              <h3>Chưa có chuyến đi để đánh giá</h3>
              <p>Bạn có thể đánh giá chuyến đã xác nhận hoặc hoàn thành sau ngày trả xe.</p>
            </div>
          )}
          {!target && data.total > data.pageSize && (
            <div className="actions">
              <button className="btn btn-light btn-small" disabled={!page} onClick={() => turn(page - 1)}>
                Trang trước
              </button>
              <span>
                {page + 1} / {Math.ceil(data.total / data.pageSize)}
              </span>
              <button
                className="btn btn-light btn-small"
                disabled={(page + 1) * data.pageSize >= data.total}
                onClick={() => turn(page + 1)}
              >
                Trang sau
              </button>
            </div>
          )}
        </section>
      )}
      <Care editable={!!data?.privateReviews} />
      {current && data && (
        <ReviewDialog trip={current} account={account} privateReviews={!!data.privateReviews} close={close} />
      )}
    </>
  );
}
