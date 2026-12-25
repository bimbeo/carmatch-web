import { lazy, useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import { pilotAccess } from './pilotAccess';
import Legacy from '../pages/Account';

const Portal = lazy(() => import('./Portal'));

export default function Pilot() {
  const [state, setState] = useState<{ session: Session | null; enabled: boolean | null }>();
  useEffect(() => {
    let current: AbortController | undefined;
    let last: string | null | undefined;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_, session) => {
      const token = session?.access_token ?? null;
      if (last === token) {
        if (session)
          setState((prev) => (prev?.session?.user.id === session.user.id ? { ...prev, session } : prev));
        return;
      }
      last = token;
      current?.abort();
      if (!session || !token) return setState({ session: null, enabled: false });
      const attempt = new AbortController();
      current = attempt;
      setState((prev) => (prev?.session?.user.id === session.user.id ? prev : undefined));
      pilotAccess(token, attempt.signal).then(
        (enabled) => {
          if (!attempt.signal.aborted) setState({ session, enabled });
        },
        () => {
          if (!attempt.signal.aborted) setState({ session, enabled: null });
        },
      );
    });
    return () => {
      current?.abort();
      current = undefined;
      subscription.unsubscribe();
    };
  }, []);
  if (!state) return <p role="status">Đang tải tài khoản…</p>;
  if (state.enabled === null)
    return (
      <div role="alert" className="mx-auto max-w-lg px-6 py-16 text-center">
        <p>Chưa tải được tài khoản. Vui lòng kiểm tra kết nối và thử lại.</p>
        <button type="button" className="mt-4 rounded-full bg-slate-900 px-6 py-3 text-white" onClick={() => window.location.reload()}>
          Thử lại
        </button>
      </div>
    );
  if (!state.enabled || !state.session) return <Legacy key={state.session?.user.id ?? 'signed-out'} />;
  return <Portal key={state.session.user.id} session={state.session} />;
}
