// Adds on-the-fly format/quality/width transforms for Cloudinary URLs (serves WebP/AVIF where supported).
export function optimizeImage(url, width) {
  if (!url) return url;
  if (url.includes('res.cloudinary.com') && url.includes('/upload/') && !/\/upload\/[^/]*(f_auto|q_auto)/.test(url)) {
    return url.replace('/upload/', `/upload/f_auto,q_auto${width ? `,w_${width}` : ''}/`);
  }
  return url;
}

export function buildSrcSet(url, widths = [480, 800, 1200, 1600]) {
  if (!url || !url.includes('res.cloudinary.com')) return undefined;
  return widths.map((w) => `${optimizeImage(url, w)} ${w}w`).join(', ');
}
