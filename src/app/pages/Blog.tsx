import { useEffect, useMemo, useRef, useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ZaloFAB from '../components/ZaloFAB';
import { useSEO } from '@/hooks/useSEO';
import { trackCtaClick, trackZaloClick } from '@/lib/analytics';
import { loadPublicBlogCards } from '@/lib/publicBlogPosts';
import { optimizedImageSrcSet, optimizedImageUrl } from '@/lib/imageUrl';
import { blogHubDescription, blogHubTitle, renderBlogHub, type BlogHubPost } from '../../../server/blog/hub.js';

declare global {
  interface Window {
    cmEnhanceBlogHub?: (root: HTMLElement | null) => void;
  }
}

const dateFormatter = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit', month: 'long', year: 'numeric', timeZone: 'Asia/Ho_Chi_Minh',
});

async function fetchPostList(path: string, signal: AbortSignal): Promise<BlogHubPost[]> {
  const response = await fetch(path, { signal });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const data: unknown = await response.json();
  if (!Array.isArray(data)) throw new Error('Invalid blog catalog');
  return data as BlogHubPost[];
}

function trackBlogAction(action: string, href: string) {
  const url = new URL(href);
  if (url.hostname === 'zalo.me') {
    trackZaloClick(action, { action });
  } else if (url.origin === location.origin) {
    trackCtaClick(action, { action, target_path: url.pathname });
  }
}

export default function Blog() {
  useSEO({ title: blogHubTitle, description: blogHubDescription, canonical: 'https://www.carmatch.vn/blog' });

  const content = useRef<HTMLDivElement>(null);
  const [posts, setPosts] = useState<BlogHubPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      try {
        const data = await fetchPostList('/data/blog-cards.json', signal)
          .catch(() => loadPublicBlogCards('all'));
        if (!signal.aborted) setPosts(data);
      } catch {
        if (!signal.aborted) setLoadError(true);
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    }

    void load();
    return () => controller.abort();
  }, []);

  const html = useMemo(() => renderBlogHub(posts, {
    imageUrl: (url) => optimizedImageUrl(url, 720, 62),
    imageSrcSet: (url) => optimizedImageSrcSet(url, [480, 720, 960], 62),
    formatDate: (date) => {
      const value = new Date(date);
      return Number.isNaN(value.getTime()) ? date : dateFormatter.format(value);
    },
    loading,
    loadError,
  }), [posts, loading, loadError]);

  useEffect(() => {
    const enhance = () => {
      window.cmEnhanceBlogHub?.(content.current?.querySelector<HTMLElement>('[data-blog-hub]') ?? null);
    };

    if (window.cmEnhanceBlogHub) {
      enhance();
      return;
    }

    let script = document.querySelector<HTMLScriptElement>('script[src="/blog-hub.js"]');
    if (!script) {
      script = document.createElement('script');
      script.src = '/blog-hub.js';
      document.head.appendChild(script);
    }
    script.addEventListener('load', enhance);
    return () => script.removeEventListener('load', enhance);
  }, [html]);

  return (
    <div className="min-h-screen bg-gray-50 pt-16 text-gray-900" style={{ fontFamily: "'Be Vietnam Pro', 'Inter', sans-serif" }}>
      <link rel="stylesheet" href="/blog-hub.css" />
      <Navbar />
      <ZaloFAB />
      <div
        ref={content}
        onClick={(event) => {
          const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[data-cta]') : null;
          if (link?.dataset.cta) trackBlogAction(link.dataset.cta, link.href);
        }}
        onSubmit={(event) => {
          const form = event.target;
          if (form instanceof HTMLFormElement && form.dataset.cta) trackBlogAction(form.dataset.cta, form.action);
        }}
        dangerouslySetInnerHTML={{ __html: html }}
      />
      <Footer />
    </div>
  );
}
