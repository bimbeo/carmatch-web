export interface BlogHubPost {
  title: string;
  slug: { current: string };
  publishedAt?: string;
  excerpt?: string;
  mainImageUrl?: string | null;
  editorialCover?: { file: string };
  mobileImages?: { url: string; width: number }[];
  categories?: string[];
}

export const blogHubTitle: string;
export const blogHubDescription: string;

export function renderBlogHub(posts: BlogHubPost[], options: {
  imageUrl: (url: string) => string;
  imageSrcSet: (url: string) => string;
  formatDate: (date: string) => string;
  loadError?: boolean;
  loading?: boolean;
}): string;
