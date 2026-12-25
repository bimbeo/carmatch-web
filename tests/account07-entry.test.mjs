import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { pilotAccess } from '../src/app/account/pilotAccess.ts';

test('the public account route loads the cohort selector', async () => {
  const app = await readFile(new URL('../src/app/App.tsx', import.meta.url), 'utf8');
  assert.match(app, /const Account = lazy\(\(\) => import\(['"]\.\/account\/Pilot['"]\)/);
  assert.match(app, /path="\/tai-khoan" element=\{<Account \/>\}/);
});

for (const enabled of [true, false]) {
  test('respects the authenticated pilot decision ' + enabled, async (t) => {
    const request = t.mock.method(globalThis, 'fetch', async () => Response.json({ enabled }));
    assert.equal(await pilotAccess('test', new AbortController().signal), enabled);
    assert.equal(request.mock.callCount(), 1);
    const [url, init] = request.mock.calls[0].arguments;
    assert.equal(url, '/api/customer-discount?account07=pilot');
    assert.equal(init.headers.Authorization, 'Bearer test');
    assert.equal(init.cache, 'no-store');
  });
}

test('503 with enabled false retries instead of selecting the old UI', async (t) => {
  const request = t.mock.method(globalThis, 'fetch', async () => Response.json({ enabled: true }));
  request.mock.mockImplementationOnce(async () => Response.json({ enabled: false }, { status: 503 }));
  assert.equal(await pilotAccess('test', new AbortController().signal), true);
  assert.equal(request.mock.callCount(), 2);
});

test('a malformed or unavailable endpoint cannot select an account UI', async (t) => {
  const request = t.mock.method(globalThis, 'fetch', async () => Response.json({}));
  request.mock.mockImplementationOnce(async () => { throw new Error('offline'); });
  await assert.rejects(pilotAccess('test', new AbortController().signal));
  assert.equal(request.mock.callCount(), 2);
});

test('timeout retries once and sign-out cancels without retry', async (t) => {
  const request = t.mock.method(globalThis, 'fetch', (_, { signal }) =>
    new Promise((_, reject) => signal.addEventListener('abort', () => reject(signal.reason))));
  await assert.rejects(pilotAccess('test', new AbortController().signal, 5));
  assert.equal(request.mock.callCount(), 2);
  const session = new AbortController();
  const pending = pilotAccess('test', session.signal);
  session.abort();
  await assert.rejects(pending);
  assert.equal(request.mock.callCount(), 3);
});
