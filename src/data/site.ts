export const SITE_ORIGIN = "https://bitacory.space";

export function articlePath(slug: string) {
  return `/blog/${encodeURIComponent(slug)}`;
}
