import { lazy, useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import Legacy from '../pages/Account';

const Portal = lazy(() => import('./Portal'));

export default function Pilot() {
  const [state, setState] = useState<{ session: Session | null; enabled: boolean }>();
  useEffect(() => {
    let current: AbortController | undefined;
    let last: string | null | undefined;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_, session) => {
      const token = session?.access_token ?? null;
      if (last === token) return;
      last = token;
      current?.abort();
      if (!session || !token) return setState({ session: null, enabled: false });
      const attempt = new AbortController();
      current = attempt;
      setState((prev) => (prev?.session?.user.id === session.user.id ? prev : undefined));
      const timer = window.setTimeout(() => attempt.abort(), 3500);
      fetch('/api/customer-discount?account07=pilot', {
        headers: { Authorization: 'Bearer ' + token },
        signal: attempt.signal,
        cache: 'no-store',
      })
        .then(async (r) => r.ok && (await r.json()).enabled === true)
        .catch(() => false)
        .then((enabled) => {
          if (current === attempt) setState({ session, enabled });
        })
        .finally(() => window.clearTimeout(timer));
    });
    return () => {
      current?.abort();
      current = undefined;
      subscription.unsubscribe();
    };
  }, []);
  if (!state) return <p role="status">Đang tải tài khoản…</p>;
  if (!state.enabled || !state.session) return <Legacy key={state.session?.user.id ?? 'signed-out'} />;
  const classic = new URLSearchParams(window.location.search).get('classic');
  if (classic === 'docs' || classic === 'benefits' || classic === 'points' || classic === 'bookings')
    return <Legacy key={state.session.user.id} initialTab={classic} back />;
  return <Portal session={state.session} />;
}
