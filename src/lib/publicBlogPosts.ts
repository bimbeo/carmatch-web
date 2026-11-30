export interface BlogPostCard {
  _id: string;
  title: string;
  slug: { current: string };
  publishedAt: string;
  excerpt: string;
  mainImageUrl: string | null;
  categories: string[];
  author: string;
}

interface BlogPostRow {
  id: string;
  title: string;
  slug: string;
  published_at: string | null;
  updated_at: string;
  created_at: string;
  excerpt: string | null;
  main_image_url: string | null;
  category_slug: string | null;
  author: string | null;
}

function normalizeCustomerText(value: string) {
  return value
    .replace(/\bCarMatch\b/g, 'Car Match')
    .replace(/\bCARMATCH\b/g, 'CAR MATCH')
    .replace(/\+84975563290/g, '+84971163290')
    .replace(/0975 563 290/g, '0971 163 290')
    .replace(/0975563290/g, '0971163290')
    .replace(/hỗ trợ\s*24\/7/gi, 'hỗ trợ trong giờ vận hành')
    .replace(/bảo\s*hiểm/gi, 'điều kiện bàn giao')
    .replace(/xác nhận tự động/gi, 'đối soát nhanh hơn')
    .replace(/chịu trách nhiệm toàn bộ/gi, 'chịu trách nhiệm theo hợp đồng và quy định đối với');
}

function toCard(row: BlogPostRow): BlogPostCard {
  const category = row.category_slug?.split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');

  return {
    _id: row.id,
    title: normalizeCustomerText(row.title || ''),
    slug: { current: row.slug },
    publishedAt: row.published_at || row.updated_at || row.created_at,
    excerpt: normalizeCustomerText(row.excerpt || ''),
    mainImageUrl: row.main_image_url || null,
    categories: category ? [category] : [],
    author: normalizeCustomerText(row.author?.trim() ? row.author : 'Car Match'),
  };
}

async function fetchArray<T>(url: string | URL, headers?: HeadersInit): Promise<T[]> {
  const response = await fetch(url, { headers });
  if (!response.ok) throw new Error(`Blog feed request failed (${response.status})`);
  const data: unknown = await response.json();
  if (!Array.isArray(data)) throw new Error('Invalid blog feed');
  return data as T[];
}

export async function loadPublicBlogCards(feed: 'latest' | 'all'): Promise<BlogPostCard[]> {
  try {
    const url = new URL('/rest/v1/blog_posts', import.meta.env.VITE_SUPABASE_URL);
    url.searchParams.set('select', 'id,title,slug,published_at,updated_at,created_at,excerpt,main_image_url,category_slug,author');
    url.searchParams.set('status', 'eq.published');
    url.searchParams.set('order', 'published_at.desc.nullslast,updated_at.desc');
    if (feed === 'latest') url.searchParams.set('limit', '3');

    // Use the anonymous Data API so a signed-in customer's session cannot change the public feed.
    const rows = await fetchArray<BlogPostRow>(url, { apikey: import.meta.env.VITE_SUPABASE_ANON_KEY });
    return rows.map(toCard);
  } catch {
    const path = feed === 'latest' ? '/data/blog-latest.json' : '/data/blog-cards.json';
    return fetchArray<BlogPostCard>(path);
  }
}
