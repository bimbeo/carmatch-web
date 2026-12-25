import { useEffect, useState } from 'react';
import { currentInvitation, forgetInvitation } from '@/lib/referral';

type Quote = {
  code: string;
  discount_type: string;
  discount_amount: number;
  discount_value: number;
  auto_applied?: boolean;
};

export function useReferral(selected: Quote | null, phone: string, total: number,
  pickup: string, end: string, blocked: boolean) {
  const [invitation, setInvitation] = useState(currentInvitation);
  const [checked, setChecked] = useState<{ key: string; offer?: Quote; message?: string }>();
  const manual = selected?.discount_type === 'referral';
  const code = (manual ? selected.code : invitation) || '';
  const clean = phone.replace(/\s/g, '');
  const ready = /^0[3-9]\d{8}$/.test(clean);
  const key = code && ready && !blocked && total > 0
    ? new URLSearchParams({ referral_only: '1', code, phone: clean, total: String(total),
        pickup_date: pickup, return_date: end }).toString()
    : '';

  useEffect(() => {
    if (!key) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch('/api/promo-validate?' + key, { signal: controller.signal, cache: 'no-store' });
        const data = await res.json();
        if (controller.signal.aborted) return;
        if (res.ok && data.discount_type === 'referral' && data.code === code) {
          setChecked({ key, offer: data });
        } else {
          setChecked({ key, message: data.error || 'Mã giới thiệu không áp dụng.' });
        }
      } catch {
        if (!controller.signal.aborted) setChecked({ key, message: 'Chưa kiểm tra được ưu đãi giới thiệu.' });
      }
    }, 180);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [key, code]);

  const pending = Boolean(key && checked?.key !== key);
  const result = key && checked?.key === key ? checked : null;
  const coupon = manual ? null : selected;
  const promo = result?.offer && (!coupon || (coupon.auto_applied && result.offer.discount_amount > coupon.discount_amount))
    ? result.offer : coupon;
  const message = blocked ? 'Lịch này không áp dụng giảm giá giới thiệu.'
    : !ready ? 'Nhập số điện thoại để kiểm tra ưu đãi dành cho khách mới.'
    : pending ? 'Đang kiểm tra ưu đãi…'
    : result?.message || (coupon && promo === coupon ? 'Vẫn ghi nhận lời mời khi dùng ưu đãi khác.' : '');
  function consume() {
    if (currentInvitation() === invitation) forgetInvitation();
  }
  function clear() {
    consume();
    setInvitation('');
    setChecked(undefined);
  }
  return { code, pending, message, promo, consume, clear };
}
