export const blogArtworkSize = { width: 1200, height: 675, type: 'image/webp' };

export function blogArtworkImage(file, width) {
  return `/generated/blog-artwork/${file}${width ? `-${width}` : ''}.webp`;
}

export function blogArtworkSrcSet(file) {
  return `${blogArtworkImage(file, 480)} 480w, ${blogArtworkImage(file, 768)} 768w, ${blogArtworkImage(file)} 1200w`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

function sourceLink(content, url) {
  if (!url || !/^https:\/\//.test(url)) return escapeHtml(content);
  return `<a href="${escapeHtml(url)}" rel="noopener noreferrer" target="_blank" style="text-decoration:underline">${escapeHtml(content)}</a>`;
}

export function renderBlogCoverFigure(cover) {
  if (!cover || !/^[a-z0-9-]+$/.test(cover.file)) return '';
  const { file, alt, sources } = cover;
  const externalSources = sources.filter(({ url }) => url);
  const hasCarMatchPhoto = sources.some(({ artist }) => artist === 'Car Match');
  const credits = externalSources.map(({ artist, title, url, license, licenseUrl }) => {
    return [
      sourceLink(title || 'Ảnh gốc', url),
      artist && escapeHtml(artist),
      license && sourceLink(license, licenseUrl),
    ].filter(Boolean).join(' · ');
  });
  if (hasCarMatchPhoto) credits.unshift('Ảnh Car Match');
  if (externalSources.length) credits.push(sources.length > 1 ? 'Ảnh ghép. Từng phần theo giấy phép ghi kèm.' : 'Ảnh đã cắt theo khung.');
  return `<figure class="blog-editorial-cover" style="margin:24px 0 28px">
    <img src="${blogArtworkImage(file)}" srcset="${blogArtworkSrcSet(file)}" sizes="(min-width: 1024px) 760px, 100vw" width="1200" height="675"
      alt="${escapeHtml(alt)}" loading="eager" decoding="async" fetchpriority="high"
      style="display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;border-radius:10px;margin:0">
    <figcaption style="text-align:left;margin-top:8px;color:#475569;font-size:13px;line-height:1.55;overflow-wrap:anywhere">
      ${escapeHtml(alt)}${credits.length ? `<br>${credits.join(' / ')}` : ''}
    </figcaption>
  </figure>`;
}
