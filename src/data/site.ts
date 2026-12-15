export const SITE_ORIGIN = "https://bitacory.space";

export const spaceLink = { to: "/app/today", label: "Ir a mi espacio" } as const;

export function articlePath(slug: string) {
  return `/blog/${encodeURIComponent(slug)}`;
}
