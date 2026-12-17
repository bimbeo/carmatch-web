import { useEffect } from 'react';
import { airportLanguages } from '@/data/airportTransfer.mjs';

interface SEOProps {
  title: string;
  description: string;
  canonical?: string;
  ogImage?: string;
  ogImageAlt?: string;
  ogImageSize?: { width: number; height: number; type: string };
  noIndex?: boolean;
}

const BASE_URL = 'https://www.carmatch.vn';
const DEFAULT_IMAGE = `${BASE_URL}/og-image-20260619.png`;
const BRAND_NAME_PATTERN = /\bcar\s*match\b/i;

export function normalizeBrandName(value: string) {
  return value.replace(/\bCarMatch\b/g, 'Car Match');
}

export function withBrandName(title: string) {
  const normalizedTitle = normalizeBrandName(title);
  return BRAND_NAME_PATTERN.test(normalizedTitle) ? normalizedTitle : `${normalizedTitle} | Car Match`;
}

function setMeta(name: string, content: string, attr: 'name' | 'property' = 'name') {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${name}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function removeMeta(name: string, attr: 'name' | 'property' = 'name') {
  document.querySelector<HTMLMetaElement>(`meta[${attr}="${name}"]`)?.remove();
}

function setLink(rel: string, href: string) {
  let el = document.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function setAlternateLink(hreflang: string, href: string) {
  let el = document.querySelector<HTMLLinkElement>(`link[rel="alternate"][hreflang="${hreflang}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'alternate');
    el.setAttribute('hreflang', hreflang);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function useSEO({ title, description, canonical, ogImage, ogImageAlt, ogImageSize, noIndex }: SEOProps) {
  useEffect(() => {
    const fullTitle = withBrandName(title);
    const normalizedDescription = normalizeBrandName(description);
    const canonicalUrl = canonical ?? (BASE_URL + window.location.pathname);
    const resolvedOgImage = ogImage ?? DEFAULT_IMAGE;
    const usesDefaultOgImage = resolvedOgImage === DEFAULT_IMAGE;
    const resolvedImageAlt = ogImageAlt ?? 'Car Match - thuê xe tự lái Hà Nội, giao xe tận sảnh chung cư';
    const english = canonicalUrl.startsWith(BASE_URL + '/en/');
    const translations = airportLanguages(canonicalUrl.slice(BASE_URL.length));
    const englishOnly = english && !translations;
    const vietnameseUrl = translations ? BASE_URL + translations.vi : canonicalUrl;
    document.documentElement.lang = english ? 'en' : 'vi';
    document.title = fullTitle;

    setMeta('description', normalizedDescription);
    setMeta(
      'robots',
      noIndex && canonicalUrl === BASE_URL + '/tai-khoan' ? 'noindex, nofollow' : noIndex
        ? 'noindex, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
        : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    );

    // Open Graph
    setMeta('og:type', canonicalUrl.startsWith(BASE_URL + '/en/guides/') ? 'article' : 'website', 'property');
    setMeta('og:site_name', 'Car Match', 'property');
    setMeta('og:locale', english ? 'en_US' : 'vi_VN', 'property');
    setMeta('og:title', fullTitle, 'property');
    setMeta('og:description', normalizedDescription, 'property');
    setMeta('og:image', resolvedOgImage, 'property');
    setMeta('og:image:alt', resolvedImageAlt, 'property');
    if (ogImageSize || usesDefaultOgImage) {
      setMeta('og:image:width', String(ogImageSize?.width ?? 1200), 'property');
      setMeta('og:image:height', String(ogImageSize?.height ?? 630), 'property');
      setMeta('og:image:type', ogImageSize?.type ?? 'image/png', 'property');
    } else {
      removeMeta('og:image:width', 'property');
      removeMeta('og:image:height', 'property');
      removeMeta('og:image:type', 'property');
    }
    setMeta('og:url', canonicalUrl, 'property');

    // Twitter
    setMeta('twitter:card', 'summary_large_image');
    setMeta('twitter:title', fullTitle);
    setMeta('twitter:description', normalizedDescription);
    setMeta('twitter:image', resolvedOgImage);
    setMeta('twitter:image:alt', resolvedImageAlt);

    // Canonical
    setLink('canonical', canonicalUrl);
    if (englishOnly) {
      document.querySelector('link[rel="alternate"][hreflang="vi-VN"]')?.remove();
      setAlternateLink('en', canonicalUrl);
    } else setAlternateLink('vi-VN', vietnameseUrl);
    setAlternateLink('x-default', vietnameseUrl);
    if (translations) setAlternateLink('en', BASE_URL + translations.en);

    // Reset on unmount
    return () => {
      if (english) document.documentElement.lang = 'vi';
      if (englishOnly || translations) document.querySelector('link[rel="alternate"][hreflang="en"]')?.remove();
      document.title = 'Thuê Xe Tự Lái Hà Nội Từ 600K/Ngày | Car Match';
      setMeta('description', 'Thuê xe tự lái Hà Nội từ 600.000đ/ngày. Xem xe, giá theo lịch, giấy tờ, cọc và phí giao nhận trước khi gửi yêu cầu.');
    };
  }, [title, description, canonical, ogImage, ogImageAlt, ogImageSize, noIndex]);
}
