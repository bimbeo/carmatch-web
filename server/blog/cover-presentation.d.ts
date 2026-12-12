export interface BlogEditorialCover {
  file: string;
  alt: string;
  sources: Array<{ title?: string; artist?: string; url?: string; license?: string; licenseUrl?: string }>;
}

export function blogArtworkImage(file: string, width?: number): string;
export function blogArtworkSrcSet(file: string): string;
export function renderBlogCoverFigure(cover?: BlogEditorialCover): string;
export const blogArtworkSize: { width: number; height: number; type: string };
