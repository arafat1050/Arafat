/**
 * Resolves bundled or public asset URLs against Vite's configured base path
 * (`import.meta.env.BASE_URL`) so assets load on both root domains (`/`) and
 * GitHub Pages project subpaths (`/repo-name/`).
 */
export function resolveAssetUrl(url: string): string {
  const trimmed = (url || '').trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed;
  }

  const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
  if (trimmed.startsWith('/')) {
    if (base && (trimmed === base || trimmed.startsWith(`${base}/`))) {
      return trimmed;
    }
    return `${base}${trimmed}`;
  }

  return `${base}/${trimmed}`;
}
