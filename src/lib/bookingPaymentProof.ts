import { supabase } from '@/lib/supabase';

const MAX_PROOF_BYTES = 8 * 1024 * 1024;
const PROOF_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/heic']);

export function validatePaymentProof(file: File): string | null {
  if (file.size === 0) return 'Ảnh không có dữ liệu';
  if (file.size > MAX_PROOF_BYTES) return 'Ảnh quá lớn, vui lòng chọn ảnh dưới 8MB';
  if ((file.type && !PROOF_MIME_TYPES.has(file.type)) || !/\.(jpe?g|png|webp|heic)$/i.test(file.name)) {
    return 'Chỉ hỗ trợ ảnh JPG, PNG, WEBP hoặc HEIC';
  }
  return null;
}

type ProofUploadTicket = { path: string; token: string; contentType: string };
type ProofUploadAction = 'create-proof-upload' | 'complete-proof-upload';

async function postProofUpload<T>(action: ProofUploadAction, body: Record<string, string | number>): Promise<T> {
  const res = await fetch(`/api/bookings?action=${action}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) throw new Error(data?.error || 'Không tải được ảnh chuyển khoản');
  return data as T;
}

export async function uploadBookingPaymentProof(bookingRef: string, phone: string, file: File): Promise<void> {
  const validationError = validatePaymentProof(file);
  if (validationError) throw new Error(validationError);

  const booking = { booking_ref: bookingRef, phone: phone.trim() };
  const ticket = await postProofUpload<ProofUploadTicket>('create-proof-upload', {
    ...booking,
    file_name: file.name,
    file_size: file.size,
  });
  const image = file.type === ticket.contentType ? file : file.slice(0, file.size, ticket.contentType);
  const { error } = await supabase.storage
    .from('payment-proofs')
    .uploadToSignedUrl(ticket.path, ticket.token, image, { contentType: ticket.contentType, cacheControl: '0' });
  if (error) throw new Error('Không tải được ảnh chuyển khoản, vui lòng thử lại');

  await postProofUpload('complete-proof-upload', { ...booking, path: ticket.path });
}
