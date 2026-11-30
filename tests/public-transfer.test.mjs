import assert from 'node:assert/strict';
import test from 'node:test';

const project = 'https://public-transfer-test.supabase.co';

function useSupabaseMock(t, fetchMock) {
  for (const [key, value] of Object.entries({
    VITE_SUPABASE_URL: project,
    VITE_SUPABASE_ANON_KEY: 'test-anon-key',
    SUPABASE_SERVICE_ROLE_KEY: 'test-service-key',
  })) {
    const previous = process.env[key];
    process.env[key] = value;
    t.after(() => {
      if (previous === undefined) delete process.env[key];
      else process.env[key] = previous;
    });
  }
  return t.mock.method(globalThis, 'fetch', fetchMock);
}

async function call(handler, req) {
  const response = {
    headers: new Map(),
    setHeader(name, value) { this.headers.set(name, value); },
    status(value) { this.statusCode = value; return this; },
    json(body) { this.body = body; return this; },
  };
  await handler({ headers: {}, ...req }, response);
  return response;
}

test('signed payment proof checks booking ownership and storage metadata before saving', async (t) => {
  const booking = { booking_ref: 'CM-A1', phone: '0912345678' };
  const maxBytes = 8 * 1024 * 1024;
  let storedPhoto;
  const updated = [];
  const fetchMock = useSupabaseMock(t, async (input, init) => {
    const url = new URL(input);
    const path = url.pathname;
    assert.equal(url.origin, project);

    if (path === '/rest/v1/website_leads') {
      assert.equal(url.searchParams.get('form_type'), 'eq.booking');
      const ref = url.searchParams.get('booking_ref');
      if (init.method === 'PATCH') {
        assert.equal(ref, 'eq.CM-A1');
        updated.push(JSON.parse(init.body).payment_proof_url);
        return new Response(null, { status: 204 });
      }
      return Response.json([{ ...booking, booking_ref: ref.slice(3) }]);
    }
    if (path.startsWith('/storage/v1/object/upload/sign/payment-proofs/')) {
      assert.equal(init.method, 'POST');
      assert.notEqual(new Headers(init.headers).get('x-upsert'), 'true');
      return Response.json({ url: path.slice('/storage/v1'.length) + '?token=test-only' });
    }
    if (path.startsWith('/storage/v1/object/info/payment-proofs/')) {
      return storedPhoto
        ? Response.json(storedPhoto)
        : Response.json({ message: 'Object not found' }, { status: 404 });
    }
    if (path.startsWith('/storage/v1/object/sign/payment-proofs/')) {
      return Response.json({ signedURL: path.slice('/storage/v1'.length) + '?token=preview-only' });
    }
    assert.fail('Unexpected request to ' + path);
  });

  const { default: handler } = await import('../api/bookings.js?public-transfer-proof');
  const issue = (body) => call(handler, {
    method: 'POST',
    query: { action: 'create-proof-upload' },
    body: { ...booking, file_name: 'image.jpeg', file_size: maxBytes, ...body },
  });
  const finish = (path, body = {}) => call(handler, {
    method: 'POST',
    query: { action: 'complete-proof-upload' },
    body: { ...booking, path, ...body },
  });

  assert.equal((await issue({ phone: '0912340000' })).statusCode, 403);
  assert.equal((await issue({ file_size: maxBytes + 1 })).statusCode, 400);
  const ticket = await issue();
  assert.equal(ticket.statusCode, 200);
  assert.equal(ticket.headers.get('Cache-Control'), 'private, no-store');
  assert.match(ticket.body.path, /^web\/[a-f0-9]{64}\/[a-f0-9-]{36}\.jpg$/);
  assert.equal(ticket.body.token, 'test-only');
  assert.equal(ticket.body.contentType, 'image/jpeg');
  assert.equal((await finish(ticket.body.path, { booking_ref: 'CM-B2' })).statusCode, 400);
  assert.equal((await finish(ticket.body.path)).statusCode, 409);
  storedPhoto = { size: maxBytes + 1, content_type: 'image/jpeg' };
  assert.equal((await finish(ticket.body.path)).statusCode, 400);
  storedPhoto = { size: maxBytes, content_type: 'image/png' };
  assert.equal((await finish(ticket.body.path)).statusCode, 400);
  assert.deepEqual(updated, []);

  storedPhoto = { size: maxBytes, content_type: 'image/jpeg' };
  const complete = await finish(ticket.body.path);
  assert.equal(complete.statusCode, 200);
  assert.deepEqual(updated, [ticket.body.path]);
  assert.match(complete.body.url, /token=preview-only$/);
  assert.equal(fetchMock.mock.calls.filter(({ arguments: [url] }) => (
    String(url).includes('/object/upload/sign/')
  )).length, 1);
});

test('blog lists select only card fields and cache successful public responses', async (t) => {
  const post = { id: 'one', slug: 'test-post', title: 'Car Match', excerpt: 'Tóm tắt', content_html: '<p>Nội dung đầy đủ</p>' };
  const queries = [];
  useSupabaseMock(t, async (input) => {
    const url = new URL(input);
    assert.equal(url.origin, project);
    assert.equal(url.pathname, '/rest/v1/blog_posts');
    queries.push(url.searchParams);
    return Response.json(url.searchParams.get('slug') === 'eq.missing' ? [] : [post]);
  });

  const { default: handler } = await import('../api/posts.js');
  const list = await call(handler, { method: 'GET', query: {} });
  assert.equal(list.statusCode, 200);
  assert.match(list.headers.get('Cache-Control'), /s-maxage=60/);
  assert.equal(list.body[0].title, post.title);
  assert.equal(Object.hasOwn(list.body[0], 'bodyHtml'), false);
  assert.doesNotMatch(queries[0].get('select'), /content_html/);
  assert.equal(queries[0].get('status'), 'eq.published');

  const detail = await call(handler, { method: 'GET', query: { slug: post.slug } });
  assert.equal(detail.statusCode, 200);
  assert.match(detail.headers.get('Cache-Control'), /s-maxage=60/);
  assert.equal(detail.body.bodyHtml, post.content_html);

  const missing = await call(handler, { method: 'GET', query: { slug: 'missing' } });
  assert.equal(missing.statusCode, 404);
  assert.equal(missing.headers.get('Cache-Control'), 'no-store');
});
