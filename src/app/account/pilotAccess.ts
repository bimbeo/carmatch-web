// Only an explicit decision from the API can select either account UI.
export async function pilotAccess(token: string, signal: AbortSignal, timeoutMs = 7000): Promise<boolean> {
  for (let attempt = 0; ; attempt++) {
    if (signal.aborted) throw new Error('Account check cancelled');
    const request = new AbortController();
    const cancel = () => request.abort();
    signal.addEventListener('abort', cancel, { once: true });
    const timer = setTimeout(cancel, timeoutMs);
    try {
      const response = await fetch('/api/customer-discount?account07=pilot', {
        headers: { Authorization: 'Bearer ' + token },
        signal: request.signal,
        cache: 'no-store',
      });
      if (!response.ok) throw new Error('Account check failed');
      const result = await response.json();
      if (typeof result?.enabled !== 'boolean') throw new Error('Missing account decision');
      return result.enabled;
    } catch (error) {
      if (signal.aborted || attempt > 0) throw error;
    } finally {
      clearTimeout(timer);
      signal.removeEventListener('abort', cancel);
    }
  }
}
