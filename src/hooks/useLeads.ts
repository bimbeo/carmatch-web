import type { AirportLeadRequest } from '@/data/airportTransfer.mjs';
import type { leadSchedule } from '@/data/tetOwnerCampaign';

import type { TetRentalRequest } from '@/data/tetRentalCampaign';

export interface LeadPayload {
  source: 'b2b' | 'partner';
  name: string;
  phone: string;
  customer_type?: string;
  form_type?: string;
  quantity?: string;
  duration?: string;
  car_model?: string;
  building?: string;
  note?: string;
  email?: string;
  company_name?: string;
  tax_code?: string;
  scenario?: string;
  vehicle_group?: string;
  monthly_pickup_date?: string;
  monthly_followup?: 'quote' | 'reserve';
  vehicle_id?: string;
  expected_km_per_vehicle_month?: number;
  days_plan?: '30';
  operation_mode?: 'self';
  invoice_required?: boolean;
  formal_quote_required?: boolean;
  preferred_contact_channel?: 'zalo' | 'email' | 'both';
  contract_sample_requested?: boolean;
  source_page?: string;
  idempotency_key?: string;
  tet_rental?: TetRentalRequest;
  tet_owner?: ReturnType<typeof leadSchedule>;
}

function buildLeadContext(omitHash = false) {
  if (typeof window === 'undefined') return '';
  const url = new URL(window.location.href);
  if (omitHash) url.hash = '';
  const utm = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']
    .map((key) => {
      const value = url.searchParams.get(key);
      return value ? `${key}=${value}` : '';
    })
    .filter(Boolean)
    .join('&');

  return [
    '[LEAD CONTEXT]',
    `Page: ${window.location.pathname}${window.location.search}`,
    `Full URL: ${url.href}`,
    `Referrer: ${document.referrer || 'Không có'}`,
    `UTM: ${utm || 'Không có'}`,
  ].join('\n');
}

export interface LeadSubmitResult {
  ok: boolean;
  error?: string;
  errorCode?: string;
  requestId?: string;
  duplicate?: boolean;
}

export async function submitLead(payload: LeadPayload | { airport_transfer: AirportLeadRequest; idempotency_key: string }): Promise<LeadSubmitResult> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 12_000);
  try {
    const airport = 'airport_transfer' in payload;
    const note = airport || payload.tet_rental ? undefined
      : [payload.note, buildLeadContext(Boolean(payload.tet_owner || payload.monthly_followup))].filter(Boolean).join('\n\n');
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (payload.idempotency_key) headers['Idempotency-Key'] = payload.idempotency_key;
    const res = await fetch('/api/leads', {
      method: 'POST',
      headers,
      body: JSON.stringify(airport ? { airport_transfer: payload.airport_transfer } : { ...payload, note }),
      signal: controller.signal,
    });
    const data = await res.json();
    if (!res.ok) return { ok: false, error: data.error || `HTTP ${res.status}`, errorCode: data.code || data.error || `http_${res.status}` };
    if (data?.ok !== true || (airport && !/^HAN-[0-9A-F]{20}$/.test(data.request_id ?? ''))) return { ok: false, error: 'Máy chủ chưa xác nhận đã lưu yêu cầu. Vui lòng thử lại.', errorCode: 'unconfirmed' };
    // The CRM owns airport_lead_created. Count only a new, acknowledged form in GA4.
    // Keep identifiers, passenger details and the URL query out of analytics.
    if (airport && !data.duplicate) {
      try {
        window.gtag?.('event', 'cm_airport_request_received', {
          page_location: window.location.origin + window.location.pathname,
          page_referrer: document.referrer.split(/[?#]/, 1)[0],
        });
      } catch { /* An analytics error must not change the response shown to the customer. */ }
    }
    return { ok: true, requestId: data.request_id, duplicate: Boolean(data.duplicate) };
  } catch (err) {
    if (!('airport_transfer' in payload)) console.error('[submitLead]', err);
    const timedOut = err instanceof DOMException && err.name === 'AbortError';
    return {
      ok: false,
      error: timedOut ? 'Máy chủ phản hồi quá chậm. Vui lòng thử lại.' : 'Lỗi mạng. Vui lòng kiểm tra kết nối và thử lại.',
      errorCode: timedOut ? 'timeout' : 'network_error',
    };
  } finally {
    window.clearTimeout(timeout);
  }
}
