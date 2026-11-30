import { fetchPostBySlug, fetchPosts, fetchPostSummaries } from '../server/blog/source.js';
import { renderBlogIndex, renderBlogPage } from '../server/blog/renderer.js';

function cachePublishedContent(res) {
  // Keep editorial updates and unpublishing visible within a minute.
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60');
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Access-Control-Allow-Origin', '*');
  try {
    const slug = typeof req.query.slug === 'string' ? req.query.slug : '';
    const format = typeof req.query.format === 'string' ? req.query.format : '';

    if (slug) {
      const post = await fetchPostBySlug(slug);

      if (!post) {
        if (format === 'html') return res.status(404).send('Không tìm thấy bài viết.');
        return res.status(404).json({ error: 'Post not found' });
      }

      cachePublishedContent(res);
      if (format === 'html') {
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        return res.status(200).send(renderBlogPage(post));
      }
      return res.status(200).json(post);
    }

    if (format === 'html') {
      const html = renderBlogIndex(await fetchPosts());
      cachePublishedContent(res);
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.status(200).send(html);
    }
    const posts = await fetchPostSummaries();
    cachePublishedContent(res);
    return res.status(200).json(posts);
  } catch (error) {
    res.setHeader('Cache-Control', 'no-store');
    console.error('Blog fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch posts' });
  }
}
