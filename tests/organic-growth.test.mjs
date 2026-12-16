import { test } from 'node:test';
import assert from 'node:assert/strict';
import { relatedGuides } from '../src/data/relatedGuides.ts';
import { submitLead } from '../src/hooks/useLeads.ts';

test('Related guides lead to distinct, readable internal destinations on each page', () => {
  const fleet = relatedGuides['/xe'].groups.flatMap(group => group.items);
  assert.ok(fleet.some(([path]) => path === '/blog/thue-xe-tu-lai-qua-dem-tinh-gia'));
  assert.ok(fleet.some(([path]) => path === '/bang-gia/thue-xe-tu-lai-ha-noi-theo-thang-du-lieu'));
  for (const [source, section] of Object.entries(relatedGuides)) {
    const seen = new Set();
    for (const [path, label] of section.groups.flatMap(group => group.items)) {
      assert.match(path, /^\/[a-z0-9]/);
      assert.notEqual(path, source);
      assert.ok(label.trim(), path);
      assert.ok(!seen.has(path), source + ' repeats ' + path);
      seen.add(path);
    }
  }
});

test('Only confirmed new airport requests emit a GA4 event without customer details', async t => {
  const win = { location: { origin: 'https://www.carmatch.vn', pathname: '/xe-san-bay-noi-bai', search: '?test=private' },
    setTimeout, clearTimeout, gtag: t.mock.fn() };
  const original = { window: globalThis.window, document: globalThis.document, fetch: globalThis.fetch };
  t.after(() => {
    for (const [key, value] of Object.entries(original)) {
      if (value === undefined) delete globalThis[key];
      else globalThis[key] = value;
    }
  });
  globalThis.window = win;
  globalThis.document = { referrer: 'https://example.com/page?test=private#example' };
  const payload = { airport_transfer: { name: 'private' }, idempotency_key: 'private' };
  const success = { ok: true, request_id: 'HAN-ABCDEF01234567890123' };
  const send = (body, status = 200) => {
    globalThis.fetch = async () => Response.json(body, { status });
    return submitLead(payload);
  };
  assert.equal((await send(success, 503)).ok, false);
  assert.equal((await send({ ok: true })).errorCode, 'unconfirmed');
  assert.equal((await send({ ...success, duplicate: true })).duplicate, true);
  assert.equal(win.gtag.mock.callCount(), 0);
  assert.equal((await send(success)).ok, true);
  assert.deepEqual(win.gtag.mock.calls.map(call => call.arguments), [
    ['event', 'cm_airport_request_received', {
      page_location: 'https://www.carmatch.vn/xe-san-bay-noi-bai', page_referrer: 'https://example.com/page',
    }],
  ]);
  win.gtag = () => { throw new Error('Analytics unavailable'); };
  assert.equal((await send(success)).ok, true);
});
