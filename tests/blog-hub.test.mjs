import assert from 'node:assert/strict';
import test from 'node:test';
import { renderBlogHub } from '../server/blog/hub.js';

const renderOptions = {
  imageUrl: (url) => url,
  imageSrcSet: (url) => `${url} 720w`,
  formatDate: (date) => date,
};

test('blog hub renders the entire catalog as plain article links before JavaScript', () => {
  const posts = Array.from({ length: 12 }, (_, index) => ({
    slug: { current: `bai-viet-${index}` },
    title: `Bài viết ${index}`,
  }));
  const html = renderBlogHub(posts, renderOptions);
  assert.equal((html.match(/<article class="cm-blog-card" data-blog-post/g) || []).length, posts.length);
  assert.doesNotMatch(html, /<article [^>]*\bhidden\b/);
  for (const { slug } of posts) assert.ok(html.includes(`href="/blog/${slug.current}"`));
  assert.match(html, /<form action="\/xe" method="get"[^>]*data-cta="blog_hub_check_dates"/);
  assert.match(html, /name="from" required/);
  assert.match(html, /name="to" required/);
});

test('blog hub escapes CMS copy and rejects malformed article paths and image URLs', () => {
  const html = renderBlogHub([
    {
      slug: { current: 'giay-to' },
      title: '<img src=x onerror=alert(1)>',
      categories: ['Giấy tờ thuê xe'],
      excerpt: '<script>bad()</script>',
      mainImageUrl: 'javascript:alert(1)',
    },
    { slug: { current: '../invalid' }, title: 'Invalid article' },
  ], renderOptions);
  assert.match(html, /&lt;img src=x/);
  assert.match(html, /&lt;script&gt;bad\(\)&lt;\/script&gt;/);
  assert.match(html, /data-topics="thu-tuc"/);
  assert.doesNotMatch(html, /<img\b|<script\b|javascript:|Invalid article/);
});

test('blog hub keeps the desktop cover and lets phones select actual WebP thumbnails', () => {
  const html = renderBlogHub([{
    slug: { current: 'chon-xe' },
    title: 'Chọn xe',
    categories: ['Kinh Nghiem Thue Xe'],
    mainImageUrl: '/blog/covers/chon-xe.jpg',
    mobileImages: [
      { url: '/blog/thumbnails/chon-xe-192.webp', width: 192 },
      { url: '/blog/thumbnails/chon-xe-384.webp', width: 384 },
      { url: 'javascript:alert(1)', width: 480 },
    ],
  }], renderOptions);

  assert.match(html, /<source media="\(max-width: 580px\)" type="image\/webp" srcset="\/blog\/thumbnails\/chon-xe-192.webp 192w, \/blog\/thumbnails\/chon-xe-384.webp 384w"/);
  assert.match(html, /<img src="\/blog\/covers\/chon-xe.jpg"[^>]*loading="lazy"/);
  assert.match(html, /Kinh nghiệm thuê xe/);
  assert.doesNotMatch(html, /javascript:/);
});
