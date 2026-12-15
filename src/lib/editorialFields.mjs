// Shared by the HTML generator and interactive routes. Match copy by its source,
// not by a child index that can move when prices or availability change.
export const compact = (value) =>
  String(value || '')
    .replace(/[\s\u00a0]+/g, ' ')
    .trim();

export function fieldKey(type, value) {
  let a = 2166136261,
    b = 5381;
  for (const c of compact(value)) {
    a = Math.imul(a ^ c.codePointAt(0), 16777619);
    b = Math.imul(b, 33) ^ c.codePointAt(0);
  }
  return type + '-' + (a >>> 0).toString(36) + '-' + (b >>> 0).toString(36);
}

export function safeTarget(value, image = false) {
  if (!value || /[\s\\<>"'\p{Cc}]/u.test(value)) return false;
  if (!image && /^(?:#[\w-]+|tel:\+?\d{6,15}|mailto:[\w.+-]+@[\w.-]+)$/.test(value)) return true;
  if (!/^\/(?!\/)|^https:\/\//.test(value)) return false;
  try {
    const url = new URL(value, 'https://www.carmatch.vn');
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function allowedChange(kind, value) {
  if (typeof value !== 'string' || !value.trim() || value.length > 5000) return false;
  if (kind === 'image' || kind === 'link') return safeTarget(value, kind === 'image');
  return !/[<>]/.test(value);
}

const blocked = new Set(
  'form button input select label textarea output script style noscript svg nav footer time template pre code option dialog'.split(
    ' ',
  ),
);
const tags = new Set('h1 h2 h3 h4 h5 h6 p li summary dt dd a figcaption blockquote strong b td th'.split(' '));

export function skipElement(tag, get, path) {
  if (blocked.has(tag) || tag.startsWith('cm-') || get('aria-hidden') === 'true') return true;
  if (['booking', 'trip-form', 'hoi-gia', 'dat-xe'].includes(get('id'))) return true;
  if (tag === 'a' && /^\/xe\/[^?]+[?]/.test(get('href') || '')) return true;
  if (path === '/blog' && (tag === 'article' || (tag === 'a' && /^\/blog\//.test(get('href') || ''))))
    return true;
  return false;
}

export function textKind(tag, value) {
  if (!tags.has(tag) || !/\p{L}/u.test(value) || value.length < 2 || value.length > 5000) return '';
  if (/(?:\d[\d.,]*\s*(?:đ(?!\p{L})|₫|VND|km\/ngày)|^\d+ (?:chỗ|xe|ngày)|^\d+\/\d+\/\d+)/iu.test(value))
    return '';
  if (tag === 'h1') return 'heading';
  if (tag === 'summary') return 'question';
  if (/^h\d$/.test(tag)) return 'subheading';
  if (tag === 'a') return 'action';
  return 'text';
}

export function fieldType(tag, parent) {
  return tags.has(tag) ? tag : parent;
}

export function editableLink(href) {
  return safeTarget(href) && !href.startsWith('#') && !/[?&](?:from|to|pickupHour|returnHour|hub)=/.test(href);
}
