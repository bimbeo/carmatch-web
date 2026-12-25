const key = 'carmatch.invitation.v1';
const duration = 30 * 24 * 60 * 60 * 1000;
const valid = (value: unknown): value is string =>
  typeof value === 'string' && /^[A-Z0-9_-]{3,32}$/.test(value);

let fallback: string | null = null;

export function captureInvitation() {
  // /dat-xe?ref=... identifies a booking, not a referral.
  if (!/^\/(?:xe(?:\/[^/]+)?\/?)?$/.test(window.location.pathname)) return;
  const code = new URLSearchParams(window.location.search).get('ref')?.trim().toUpperCase();
  if (!valid(code)) return;
  fallback = JSON.stringify({ code, expires: Date.now() + duration });
  try {
    localStorage.setItem(key, fallback);
    fallback = null;
  } catch { /* Keep the invitation during SPA navigation if storage is disabled. */ }
}

export function currentInvitation(): string {
  if (typeof window === 'undefined') return '';
  try {
    const value = JSON.parse(fallback ?? localStorage.getItem(key) ?? 'null');
    if (valid(value?.code) && Number.isFinite(value.expires) && value.expires > Date.now()) return value.code;
    if (value) forgetInvitation();
  } catch { /* Ignore unavailable or malformed storage. */ }
  return '';
}

export function forgetInvitation() {
  fallback = null;
  try { localStorage.removeItem(key); } catch { /* Storage unavailable. */ }
}
