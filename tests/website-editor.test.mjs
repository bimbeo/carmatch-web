import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, readFile, rm, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildEditorCatalog, editPost, landingCatalog, publishedVersions } from '../scripts/website-editor.mjs';
import { fieldKey, safeTarget } from '../src/lib/editorialFields.mjs';

const html =
  '<!doctype html><html><head><title>Thuê xe</title><link rel="canonical" href="https://www.carmatch.vn/"><meta name="description" content="Mô tả"><meta property="og:image" content="/main.jpg"><meta property="og:title" content="Thuê xe"><script type="application/ld+json">' +
  JSON.stringify({
    '@type': 'FAQPage',
    mainEntity: [{ name: 'Giấy tờ?', acceptedAnswer: { text: 'Dùng hộ chiếu.' } }],
    price: '400000',
    url: 'https://www.carmatch.vn/',
  }) +
  '</script></head><body><main><header><h1>Chuyến 2 ngày 1 đêm</h1></header><h2>Gợi ý</h2><details><summary>Giấy tờ?</summary><p>Dùng hộ chiếu.</p></details><p>Dùng hộ chiếu.</p><a href="/xe">Xem xe</a><picture><source srcset="/old.jpg"><img src="/old.jpg" srcset="/old.jpg" alt="Ảnh"></picture><form><p>Họ tên</p><button>Đặt ngay</button></form><p>Giá từ 600.000đ</p><a href="/xe/a?from=1">Chọn xe</a></main></body></html>';
test('source-based fields update repeated answers, metadata, responsive images, schema and preserve system fields', () => {
  const initial = landingCatalog(html, '/');
  assert.equal(initial.html, html);
  const key = (text) => initial.fields.find((f) => f.value === text)?.id;
  for (const value of ['Họ tên', 'Đặt ngay', 'Giá từ 600.000đ', 'Chọn xe']) assert.equal(key(value), undefined);
  assert.equal(key('Chuyến 2 ngày 1 đêm'), fieldKey('heading', 'Chuyến 2 ngày 1 đêm'));
  const edits = {
    seoTitle: 'Thuê & lái',
    seoDescription: 'Bản mới',
    shareImage: '/new.jpg',
    [key('Dùng hộ chiếu.')]: 'Gửi thông tin.',
    [key('Giấy tờ?')]: 'Cần gì?',
    [key('/xe')]: '/xe/abc',
    [key('/old.jpg')]: '/new.jpg',
    [key('Ảnh')]: 'Xe gia đình',
  };
  const result = landingCatalog(html, '/', edits);
  assert.equal(result.html.match(/Gửi thông tin\./gu).length, 3);
  assert.equal(result.html.match(/Cần gì\?/gu).length, 2);
  assert.match(result.html, /href="\/xe\/abc"/);
  assert.match(result.html, /srcset="\/new.jpg"/);
  assert.match(result.html, /alt="Xe gia đình"/);
  assert.match(result.html, /rel="canonical" href="https:\/\/www.carmatch.vn\/"/);
  assert.match(result.html, /property="og:title" content="Thuê &amp; lái"/);
  assert.match(result.html, /name="description" content="Bản mới"/);
  assert.match(result.html, /"price":"400000"/);
  assert.match(result.html, /<button>Đặt ngay/);
  assert.equal(result.applied.shareImage, 'https://www.carmatch.vn/new.jpg');
});
test('reject executable targets, html in text, and empty posts', () => {
  for (const url of [
    '//evil.invalid',
    'javascript:alert(1)',
    '/\\evil.invalid',
    'https://a@evil.invalid',
    'data:text/html,boom',
  ])
    assert.equal(safeTarget(url), false);
  assert.equal(
    landingCatalog(html, '/', {
      seoTitle: '<script>abc</script>',
      [fieldKey('link', '/xe')]: 'javascript:test',
    }).html,
    html,
  );
  for (const changes of [
    { bodyHtml: '<h1>Second</h1>' },
    { bodyHtml: '<script>abc</script>' },
    { ctaPrimaryUrl: 'javascript:test' },
  ])
    assert.throws(() => editPost({}, { changes }));
});
test('blog publication keeps canonical, sanitizes body, clears superseded artwork and supports resetting to the original', () => {
  const post = {
    title: 'Bài',
    slug: { current: 'bai' },
    seoTitle: 'Tìm',
    canonicalUrl: '/blog/bai',
    editorialCover: { file: 'old' },
    bodyHtml: '<p>Ban đầu</p>',
  };
  const edited = editPost(post, {
    revision: 2,
    created_at: '2026-12-15',
    changes: {
      bodyHtml: '<p onclick="x()">Gợi ý</p><script>x()</script>',
      mainImageUrl: '/new.jpg',
      ctaEnabled: 'off',
      seoTitle: 'Tự lái | Car Match',
    },
  });
  assert.equal(edited.canonicalUrl, post.canonicalUrl);
  assert.equal(edited.bodyHtml, '<p>Gợi ý</p>');
  assert.equal(edited.editorialCover, undefined);
  assert.equal(edited.seoTitle, 'Tự lái');
  assert.equal(edited.ctaEnabled, false);
  assert.equal(editPost(post, { revision: 3, changes: {} }).bodyHtml, post.bodyHtml);
});
test('catalog comes from sitemap including nested URLs, only changed public fields are shipped', async (t) => {
  const dir = await mkdtemp(join(tmpdir(), 'cm-catalog-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  await mkdir(join(dir, 'en/test'), { recursive: true });
  for (const path of ['', 'en/test']) await writeFile(join(dir, path, 'index.html'), html);
  await writeFile(
    join(dir, 'sitemap.xml'),
    '<loc>https://www.carmatch.vn/</loc><loc>https://www.carmatch.vn/en/test</loc>',
  );
  const changes = { seoTitle: 'Title', unknown: 'hidden' };
  await buildEditorCatalog(
    dir,
    [],
    new Map([['/en/test', { revision: 3, changes, originals: { example: 'secret' } }]]),
  );
  const read = async (name) => JSON.parse(await readFile(join(dir, 'data/editor/' + name + '.json'), 'utf8'));
  assert.deepEqual(
    (await read('index')).map((x) => x.path),
    ['/', '/en/test'],
  );
  assert.deepEqual(await read('published'), { '/en/test': { seoTitle: 'Title' } });
  assert.equal((await read('en.test')).revision, 3);
  assert.doesNotMatch(JSON.stringify(await read('en.test')), /hidden|secret/);
});
test('publisher reads all pages from the published view and aborts on database errors', async () => {
  const query = {
    from(table) {
      assert.equal(table, 'website_published_content');
      return this;
    },
    select() {
      return this;
    },
    order() {
      return this;
    },
    range(start) {
      return { data: Array.from({ length: start === 0 ? 100 : 1 }, (_, i) => ({ path: '/p' + (start + i) })) };
    },
  };
  assert.equal((await publishedVersions(query)).size, 101);
  await assert.rejects(
    publishedVersions({
      ...query,
      range() {
        return { error: { message: 'DB error' } };
      },
    }),
    /DB error/,
  );
});
