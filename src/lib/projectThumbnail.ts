/** public/images/projects/{slug}.jpg (또는 .png) — 없으면 그라데이션 플레이스홀더 */

export function slugFromProjectUrl(url: string): string {
  if (url.startsWith('/projects/')) return url.replace('/projects/', '').replace(/\/$/, '');
  return url;
}

/** 명시적 thumbnail > /images/projects/{slug}.webp > /images/projects/{slug}.jpg */
export function resolveThumbnailPath(slug: string, explicit?: string): string | undefined {
  if (explicit) return explicit;
  return `/images/projects/${slug}.webp`;
}

export function thumbnailPlaceholderHue(slug: string): number {
  let hash = 0;
  for (let i = 0; i < slug.length; i++) {
    hash = slug.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash) % 360;
}