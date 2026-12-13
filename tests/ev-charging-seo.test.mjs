import { chargingFeeFallback } from '../server/blog/electric-revisions.js';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const GENERATOR_PATH = new URL('../scripts/generate-static-blog.mjs', import.meta.url);
const HUB_PATH = new URL('../src/app/pages/ElectricRental.tsx', import.meta.url);
const DETAIL_PATH = new URL('../src/app/pages/CarDetail.tsx', import.meta.url);
const KNOWLEDGE_PATH = new URL('../src/data/geoKnowledge.ts', import.meta.url);
const SITEMAP_PATH = new URL('../public/sitemap.xml', import.meta.url);

test('charging-cost guide gives a direct, contract-safe answer without a fixed charging rate', async () => {
  const source = await readFile(GENERATOR_PATH, 'utf8');
  assert.ok(source.includes('chargingFeeFallback(siteUrl)'));
  const post = chargingFeeFallback('https://www.carmatch.vn');
  const article = post.bodyHtml;
  assert.equal(post.slug.current, 'thue-xe-dien-ai-tra-phi-sac');
  assert.equal(post.canonicalUrl, 'https://www.carmatch.vn/blog/thue-xe-dien-ai-tra-phi-sac');
  assert.equal(post.ctaPrimaryUrl, '#lich-thue');
  assert.doesNotMatch(article, /Câu trả lời ngắn:|không nên mặc định phí sạc đã nằm trong giá thuê xe điện/);
  assert.match(post.excerpt, /trụ đã được Car Match xác nhận trong gói, khách không trả thêm tiền điện/);
  assert.doesNotMatch(post.seoTitle, /Car Match/);
  assert.match(article, /báo giá, xác nhận đặt xe hoặc hợp đồng/);
  assert.match(article, /mức pin cần có khi trả/);
  assert.ok(article.includes('<div class="table-wrap"><table>'));
  assert.match(article, /Chụp màn hình mức pin và đồng hồ km/);
  assert.ok(article.includes('https://vgreen.net/vi/cau-hoi-thuong-gap'));
  assert.ok(article.includes('href="/thue-xe-dien-ha-noi"'));
  assert.doesNotMatch(article, /3[.,]858|mọi khách thuê (?:luôn )?được sạc miễn phí|phí sạc luôn (?:được )?bao gồm/i);
});

test('electric hub states the current included-charging policy while vehicle detail keeps the policy guide', async () => {
  const [hub, detail] = await Promise.all([
    readFile(HUB_PATH, 'utf8'),
    readFile(DETAIL_PATH, 'utf8'),
  ]);

  assert.match(hub, /điện sạc tại trụ nằm trong giá thuê/i);
  assert.match(hub, /phạm vi trụ áp dụng/);
  assert.match(hub, /phí chiếm dụng vị trí sạc/);
  assert.doesNotMatch(hub, /đơn giá điện|giá kWh/i);

  assert.match(detail, /car\.fuel === 'Điện'/);
  assert.match(detail, /to="\/blog\/thue-xe-dien-ai-tra-phi-sac"/);
  assert.match(detail, /car_detail_ev_charging_guide/);
});

test('charging-cost guide is represented in GEO knowledge and the public sitemap', async () => {
  const [knowledge, sitemap] = await Promise.all([
    readFile(KNOWLEDGE_PATH, 'utf8'),
    readFile(SITEMAP_PATH, 'utf8'),
  ]);

  assert.match(knowledge, /id: 'electric-rental-charging-cost'/);
  assert.match(knowledge, /path: '\/blog\/thue-xe-dien-ai-tra-phi-sac'/);
  assert.match(knowledge, /báo giá, xác nhận đặt xe hoặc hợp đồng/);
  assert.match(knowledge, /'\/thue-xe-dien-ha-noi'/);
  assert.match(sitemap, /https:\/\/www\.carmatch\.vn\/blog\/thue-xe-dien-ai-tra-phi-sac/);
  assert.match(sitemap, /<lastmod>2026-11-08<\/lastmod>/);
});
