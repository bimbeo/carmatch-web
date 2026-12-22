import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import sharp from 'sharp';
import { localizeBlogImages } from '../scripts/vehicle-cover-cache.mjs';

const src = '/generated/static-images/a0123456789bcdef.webp';
const remote = 'https://example.supabase.co/storage/v1/object/public/content-marketing/blog/mobile-202612/abc/416-abc';
const tag = '<img alt="Khởi hành" src="' + src + '" srcset="' + remote + ' 416w" sizes="100vw" loading="lazy">';

test('legacy responsive blog images use local widths, including the original for narrow images', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'blog-widths-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const output = join(dir, 'generated/static-images');
  await mkdir(output, { recursive: true });
  await sharp(fileURLToPath(new URL('../public/brand/carmatch-logo-stacked-navy.png', import.meta.url)))
    .resize(518).webp().toFile(join(dir, src));
  const html = '<p>Đi đâu?</p>' + tag;
  const revised = await localizeBlogImages([{ bodyHtml: html }, { bodyHtml: tag }, {}], dir);
  assert.equal(revised[0].bodyHtml, html.replace(remote + ' 416w', src.replace('.webp', '-416.webp') + ' 416w, ' + src + ' 518w'));
  assert.ok(revised[0].bodyHtml.endsWith(revised[1].bodyHtml));
  assert.equal((await readdir(output)).length, 2);
  assert.equal((await sharp(join(dir, src.replace('.webp', '-416.webp'))).metadata()).width, 416);
  assert.deepEqual(await localizeBlogImages(revised, dir), revised);
});

test('preserve manually selected images, mixed sources, uncached originals and external links', async () => {
  const posts = [tag, tag.replace(src, '/custom.webp'), tag.replace(remote, '/editor.webp'),
    tag.replace('416w', '416w, /editor.webp 800w'), '<a href="' + remote + '">Bản gốc</a>'].map(bodyHtml => ({ bodyHtml }));
  assert.deepEqual(await localizeBlogImages(posts, '.'), posts);
});
