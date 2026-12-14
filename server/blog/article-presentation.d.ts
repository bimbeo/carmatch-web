export const depositSlug: string;
export const depositTitle: string;
export function visibleArticleExcerpt(excerpt?: string, bodyHtml?: string): string;
export function rentalArticleAction(post: {
  slug: { current: string };
  ctaEnabled?: boolean;
  ctaPrimaryUrl?: string;
}): { href: string; label: string } | null;
export function rentalArticleActionOffset(bodyHtml: string): number;
export function renderPriceGuideSchedule(post: { slug: { current: string } }): string;
