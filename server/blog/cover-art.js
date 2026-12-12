import artwork from './cover-catalog.json' with { type: 'json' };
import { parseFragment, serialize } from 'parse5';
import { blogArtworkImage } from './cover-presentation.js';

const genericPickupPhotoSlugs = new Set([
  'giao-xe-tu-lai-tan-noi-ha-noi',
  'giao-xe-vinhomes-ocean-park-hen-o-dau',
  'hen-nhan-xe-va-chon-tuyen-tu-ecopark',
  'times-city-chon-xe-di-tinh-cuoi-tuan',
  'hen-nhan-xe-cau-giay-theo-tuyen',
  'tu-long-bien-di-ha-long-ninh-binh-noi-bai',
  'chon-diem-nhan-xe-ha-dong-truoc-khi-di-tinh',
]);

function isReplacedImage(node, siteUrl, paths, isPickupArticle) {
  const alt = node.attrs.find(({ name }) => name === 'alt')?.value || '';
  if (isPickupArticle && /^(Ảnh thực tế Hyundai Creta trong danh mục Car Match|Vị trí lái và cụm điều khiển của Hyundai Creta)$/u.test(alt)) {
    return true;
  }
  const src = node.attrs.find(({ name }) => name === 'src')?.value;
  try {
    return Boolean(src) && paths.includes(new URL(src, siteUrl).pathname);
  } catch {
    return false;
  }
}

function removeReplacedPhotos(html, siteUrl, paths, isPickupArticle) {
  const document = parseFragment(html);
  document.childNodes = document.childNodes.filter((node) => !(
    node.tagName === 'figure' && node.childNodes.some((child) =>
      child.tagName === 'img' && isReplacedImage(child, siteUrl, paths, isPickupArticle))
  ));
  return serialize(document);
}

export function applyBlogCover(post, siteUrl) {
  const slug = post.slug?.current || post.slug;
  if (!Object.hasOwn(artwork, slug)) return post;

  const { replacesImagePaths = [], ...editorialCover } = artwork[slug];
  const { file } = editorialCover;
  const isPickupArticle = genericPickupPhotoSlugs.has(slug);
  return {
    ...post,
    mainImageUrl: new URL(blogArtworkImage(file), siteUrl).href,
    mobileImages: [192, 384].map((width) => ({ url: blogArtworkImage(file, width), width })),
    editorialCover,
    ...(post.bodyHtml && (isPickupArticle || replacesImagePaths.length)
      ? { bodyHtml: removeReplacedPhotos(post.bodyHtml, siteUrl, replacesImagePaths, isPickupArticle) }
      : {}),
  };
}
