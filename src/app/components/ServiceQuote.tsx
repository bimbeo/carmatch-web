import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { submitLead, type LeadPayload } from '@/hooks/useLeads';
import type { AirportLeadRequest } from '@/data/airportTransfer.mjs';
import { trackEvent } from '@/lib/analytics';

export const inputStyle = 'mt-1.5 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 py-3 text-base font-medium text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100';
export const primaryStyle = 'flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#121a44] px-4 py-3 text-base font-bold text-white hover:bg-indigo-900 disabled:opacity-60';
export const panelStyle = 'min-w-0 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7';

export function ServiceFAQ({ title, items }: {title: string; items: string[][]}) {
  return <section className="mx-auto max-w-3xl py-12">
    <h2 className="mb-5 text-2xl font-bold tracking-tight">{title}</h2>
    {items.map(([question, answer]) => <details key={question} className="group border-t border-slate-200">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-5 font-bold">
        {question}<ChevronDown className="size-5 shrink-0 group-open:rotate-180" aria-hidden />
      </summary>
      <p className="pb-5 leading-7 text-slate-700">{answer}</p>
    </details>)}
  </section>;
}

// Keep the key for an identical retry, including an uncertain response after a timeout.
export function useServiceQuote() {
  const [ready, setReady] = useState(false);
  const [pending, setPending] = useState(false);
  const [reference, setReference] = useState('');
  const [failed, setFailed] = useState(false);
  const active = useRef(false);
  const last = useRef<{ identity: string; key: string } | null>(null);
  useEffect(() => { setReady(true); }, []);

  async function send(payload: LeadPayload | { airport_transfer: AirportLeadRequest }) {
    if (active.current || !ready || reference) return;
    active.current = true;
    setPending(true);
    setFailed(false);
    const airport = 'airport_transfer' in payload;
    const properties = airport ? { direction: payload.airport_transfer.direction }
      : { customer_type: payload.customer_type, scenario: payload.scenario };
    try {
      const identity = JSON.stringify(airport ? { ...payload.airport_transfer, attribution: undefined } : payload);
      if (last.current?.identity !== identity) last.current = { identity, key: crypto.randomUUID() };
      trackEvent(airport ? 'airport_quote_submit_attempt' : 'monthly_quote_submit_attempt', properties);
      const result = await submitLead({ ...payload, idempotency_key: last.current.key });
      if (!result.ok || !result.requestId || (!airport && !/^CMTH-[0-9A-F]{12}$/.test(result.requestId))) {
        throw new Error('Unconfirmed quote');
      }
      setReference(result.requestId);
      last.current = null;
      if (!airport) trackEvent('monthly_quote_submit_success', { ...properties, duplicate_replay: !!result.duplicate });
    } catch {
      setFailed(true);
      trackEvent(airport ? 'airport_quote_error' : 'monthly_quote_submit_error', properties);
    } finally {
      active.current = false;
      setPending(false);
    }
  }
  return { ready, pending, reference, failed, send, reset: () => { setReference(''); setFailed(false); } };
}
