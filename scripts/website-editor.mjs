import { mkdir, readFile, writeFile, access } from 'node:fs/promises';
import { join } from 'node:path';
import { parse, serialize } from 'parse5';
import { sanitizeBlogHtml } from '../server/blog/sanitize.js';
import {
  compact,
  allowedChange,
  fieldKey,
  fieldType,
  skipElement,
  textKind,
  editableLink,
  safeTarget,
} from '../src/lib/editorialFields.mjs';

const site = 'https://www.carmatch.vn';
const own = (o, k) => Object.hasOwn(o, k);
const valueOf = (node) =>
  node.nodeName === '#text' ? node.value : (node.childNodes || []).map(valueOf).join('');
const attr = (node, name) => node.attrs?.find((item) => item.name === name)?.value;
const setAttr = (node, name, value) => {
  const item = node.attrs.find((a) => a.name === name);
  if (item) item.value = value;
  else node.attrs.push({ name, value });
};

export async function publishedVersions(db) {
  const out = new Map();
  if (!db) {
    if (process.env.VERCEL_ENV === 'production')
      throw new Error('Published content requires the server database connection');
    return out;
  }
  if (!process.env.VERCEL && process.env.WEBSITE_EDITOR_OFFLINE === '1') {
    console.warn('[website editor] Local preview without published overrides');
    return out;
  }
  for (let start = 0; ; start += 100) {
    const { data, error } = await db
      .from('website_published_content')
      .select('path,revision,changes,created_at')
      .order('path')
      .range(start, start + 99);
    if (error) throw new Error('Cannot read published website edits: ' + error.message);
    for (const row of data) out.set(row.path, row);
    if (data.length < 100) return out;
  }
}

const blogFields = [
  ['title', 'heading', 'Tiêu đề bài'],
  ['excerpt', 'text', 'Tóm tắt trên danh sách'],
  ['seoTitle', 'seo', 'Tiêu đề tìm kiếm'],
  ['seoDescription', 'seo', 'Mô tả tìm kiếm'],
  ['mainImageUrl', 'image', 'Ảnh bìa'],
  ['imageAlt', 'text', 'Mô tả ảnh bìa'],
  ['bodyHtml', 'html', 'Nội dung bài'],
  ['ctaTitle', 'action', 'Tiêu đề lời mời'],
  ['ctaDescription', 'text', 'Mô tả lời mời'],
  ['ctaPrimaryLabel', 'action', 'Tên nút chính'],
  ['ctaPrimaryUrl', 'link', 'Liên kết chính'],
  ['ctaZaloLabel', 'action', 'Tên nút Zalo'],
  ['ctaZaloUrl', 'link', 'Liên kết Zalo'],
  ['ctaEnabled', 'toggle', 'Hiển thị lời mời cuối bài'],
];

export function editPost(original, row) {
  if (!row) return original;
  const post = { ...original, updatedAt: row.created_at, editedVersion: row.revision };
  for (const [key, kind] of blogFields) {
    const value = row.changes[key];
    if (value === undefined) continue;
    if (kind === 'html') {
      if (typeof value !== 'string' || /<h1\b/i.test(value)) throw new Error('Invalid article for ' + row.path);
      const clean = sanitizeBlogHtml(value);
      if (!clean.replace(/<[^>]*>/g, '').trim()) throw new Error('Empty article for ' + row.path);
      post.bodyHtml = clean;
    } else if (kind === 'toggle') post.ctaEnabled = value === 'on';
    else {
      if (!allowedChange(kind, value)) throw new Error('Invalid field ' + key + ' for ' + row.path);
      post[key] = key === 'seoTitle' ? value.trim().replace(/\s*\|\s*Car Match$/i, '') : value.trim();
      if (key === 'mainImageUrl') {
        post.mainImageUrl = new URL(value, site).href;
        post.mobileImages = [];
        delete post.editorialCover;
        post.customCover = true;
      }
      if (key === 'imageAlt' && post.editorialCover)
        post.editorialCover = { ...post.editorialCover, alt: value };
      if (key === 'seoTitle' || key === 'seoDescription') post[key + 'Edited'] = true;
    }
  }
  return post;
}

function postCatalog(post, title, description) {
  const fallback = {
    seoTitle: title.replace(/ \| Car Match$/i, ''),
    seoDescription: description,
    imageAlt: post.editorialCover?.alt || post.title,
    ctaTitle: 'Sẵn sàng đặt xe?',
    ctaDescription: 'Nhắn Zalo Car Match để được tư vấn xe phù hợp và giao xe tận nơi.',
    ctaZaloLabel: 'Đặt xe qua Zalo',
    ctaZaloUrl: 'https://zalo.me/0971163290',
  };
  return blogFields.map(([id, kind, label]) => ({
    id,
    kind,
    label,
    value:
      kind === 'toggle'
        ? post.ctaEnabled === false
          ? 'off'
          : 'on'
        : kind === 'seo'
          ? fallback[id]
          : post[id] || fallback[id] || '',
  }));
}

const labels = {
  heading: 'Tiêu đề chính',
  subheading: 'Tiêu đề mục',
  question: 'Câu hỏi',
  text: 'Nội dung',
  action: 'Nhãn liên kết',
  link: 'Đường dẫn',
  image: 'Ảnh',
  alt: 'Mô tả ảnh',
};
function walk(node, visit) {
  visit(node);
  for (const child of node.childNodes || []) walk(child, visit);
}

// Keep widgets, links, layout and prices in code. A field is tied to the source
// wording, so reordering sections cannot apply an old edit to unrelated text.
export function landingCatalog(html, path, changes = {}) {
  const doc = parse(html);
  const fields = new Map(),
    applied = {},
    replacements = new Map(),
    metas = [],
    schemas = [];
  let main,
    titleNode,
    section = '';
  walk(doc, (n) => {
    if (n.tagName === 'main') main ||= n;
    if (n.tagName === 'title' && n.parentNode.tagName === 'head') titleNode = n;
    if (n.tagName === 'meta') metas.push(n);
    if (n.tagName === 'script' && attr(n, 'type') === 'application/ld+json') schemas.push(n);
  });
  function field(id, kind, label, value, apply) {
    if (own(changes, id) && allowedChange(kind, changes[id])) {
      const edit = changes[id].trim();
      if (value) replacements.set(compact(value), edit);
      apply(edit);
      applied[id] = edit;
      value = edit;
    }
    if (!fields.has(id)) fields.set(id, { id, kind, label, value, section });
    return value;
  }
  const metaValue = (key) =>
    attr(metas.find((n) => [attr(n, 'name'), attr(n, 'property')].includes(key)) || {}, 'content') || '';
  const updateMeta = (keys, value) => {
    for (const n of metas)
      if (keys.includes(attr(n, 'name') || attr(n, 'property'))) setAttr(n, 'content', value);
  };
  const title = field('seoTitle', 'seo', 'Tiêu đề tìm kiếm', valueOf(titleNode), (v) => {
    titleNode.childNodes[0].value = v;
    updateMeta(['og:title', 'twitter:title'], v);
  });
  const description = field('seoDescription', 'seo', 'Mô tả tìm kiếm', metaValue('description'), (v) =>
    updateMeta(['description', 'og:description', 'twitter:description'], v),
  );
  field('shareImage', 'image', 'Ảnh khi chia sẻ', metaValue('og:image'), (v) => {
    updateMeta(['og:image', 'twitter:image'], new URL(v, site).href);
  });
  function visit(n, parentTag = '') {
    if (n.nodeName === '#text') {
      const text = compact(n.value),
        kind = textKind(parentTag, text);
      if (!kind) return;
      field(fieldKey(kind, text), kind, labels[kind], text, (v) => {
        n.value = n.value.replace(/\S(?:[\s\S]*\S)?/u, () => v);
      });
      return;
    }
    const tag = n.tagName,
      get = (k) => attr(n, k);
    if (!tag || skipElement(tag, get, path)) return;
    if (tag === 'h2') section = compact(valueOf(n)).slice(0, 100);
    if (tag === 'a' && editableLink(get('href'))) {
      const url = get('href');
      field(fieldKey('link', url), 'link', compact(valueOf(n)).slice(0, 72) || labels.link, url, (v) =>
        setAttr(n, 'href', v),
      );
    }
    if (tag === 'img' && safeTarget(get('src'), true)) {
      const src = get('src');
      field(fieldKey('image', src), 'image', labels.image, src, (v) => {
        setAttr(n, 'src', v);
        n.attrs = n.attrs.filter((a) => !['srcset', 'sizes'].includes(a.name));
        if (n.parentNode?.tagName === 'picture')
          for (const s of n.parentNode.childNodes) if (s.tagName === 'source') setAttr(s, 'srcset', v);
      });
      field(fieldKey('alt', src), 'alt', labels.alt, get('alt') || '', (v) => setAttr(n, 'alt', v));
    }
    for (const c of n.childNodes || []) visit(c, fieldType(tag, parentTag));
  }
  if (main) visit(main);
  const heading = compact(valueOf(findTag(main, 'h1') || {})) || title;
  for (const node of schemas) {
    if (!Object.keys(applied).length) break;
    const parsed = JSON.parse(valueOf(node));
    // Only descriptive schema fields can be rewritten. URLs, availability,
    // prices and identifiers belong to the product and booking systems.
    node.childNodes[0].value = JSON.stringify(parsed, (key, val) => {
      if (typeof val === 'string' && ['headline', 'description', 'name', 'text', 'caption'].includes(key)) {
        return replacements.get(compact(val)) || val;
      }
      return val;
    }).replaceAll('<', '\\u003c');
  }
  if (applied.shareImage) applied.shareImage = new URL(applied.shareImage, site).href;
  return {
    fields: [...fields.values()],
    applied,
    title,
    description,
    heading,
    html: Object.keys(applied).length ? serialize(doc) : html,
  };
}

function findTag(n, tag) {
  if (!n || n.tagName === tag) return n;
  for (const c of n.childNodes || []) {
    const result = findTag(c, tag);
    if (result) return result;
  }
}

export async function buildEditorCatalog(dir, posts, versions) {
  const blog = new Map(posts.map((post) => ['/blog/' + post.slug.current, post]));
  const folder = join(dir, 'data/editor');
  await mkdir(folder, { recursive: true });
  await mkdir(join(dir, 'data/articles'), { recursive: true });
  const hasPageEdits = [...versions].some(
    ([path, row]) => !blog.has(path) && Object.keys(row.changes).length > 0,
  );
  const pages = [],
    publicEdits = {};
  const xml = await readFile(join(dir, 'sitemap.xml'), 'utf8');
  for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const path = new URL(m[1]).pathname;
    if (!/^\/(?:[a-z0-9_-]+(?:\/[a-z0-9_-]+)*)?$/.test(path)) throw new Error('Unexpected page path ' + path);
    const row = versions.get(path),
      post = blog.get(path);
    const name = path.slice(1).replaceAll('/', '.') || 'home-page';
    const target = join(dir, path, 'index.html');
    const html = await readFile(target, 'utf8');
    let fields, heading;
    if (post) {
      const doc = parse(html);
      let title = '',
        description = '';
      walk(doc, (n) => {
        if (n.tagName === 'title' && n.parentNode.tagName === 'head') title = valueOf(n);
        if (n.tagName === 'meta' && attr(n, 'name') === 'description') description = attr(n, 'content');
      });
      fields = postCatalog(post, title, description);
      await writeFile(join(dir, 'data/articles', post.slug.current + '.json'), JSON.stringify(post));
      heading = post.title;
    } else {
      const result = landingCatalog(html, path, row?.changes);
      fields = result.fields;
      heading = result.heading;
      if (hasPageEdits) {
        if (Object.keys(result.applied).length) publicEdits[path] = result.applied;
        const state = Object.keys(result.applied).length ? 'edited' : 'available';
        result.html = result.html.replace(
          '</head>',
          '<meta name="website-copy" content="' + state + '"></head>',
        );
        await writeFile(target, result.html);
        const alias = join(dir, path + '.html');
        if (
          path !== '/' &&
          (await access(alias).then(
            () => true,
            () => false,
          ))
        )
          await writeFile(alias, result.html);
      }
    }
    const item = {
      path,
      kind: post ? 'blog' : 'landing',
      title: heading,
      file: name + '.json',
      revision: row?.revision || 0,
    };
    await writeFile(join(folder, item.file), JSON.stringify({ ...item, fields }));
    pages.push(item);
  }
  if (
    new Set(pages.map((p) => p.file)).size !== pages.length ||
    pages.filter((p) => p.kind === 'blog').length !== blog.size
  ) {
    throw new Error('Website editor catalog does not match the sitemap');
  }
  await writeFile(join(folder, 'index.json'), JSON.stringify(pages));
  await writeFile(join(folder, 'published.json'), JSON.stringify(publicEdits));
  console.log('[website editor]', pages.length, 'public pages,', blog.size, 'blog posts');
}
