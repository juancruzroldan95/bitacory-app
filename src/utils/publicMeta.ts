import { SITE_ORIGIN } from "@/data/site";

export function publicMeta(path: string, title: string, description: string, type = "website") {
  const url = new URL(path, SITE_ORIGIN).href;

  return [
    { title },
    { name: "description", content: description },
    { tagName: "link" as const, rel: "canonical", href: url },
    { property: "og:type", content: type },
    { property: "og:site_name", content: "Bitacory" },
    { property: "og:locale", content: "es_AR" },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: url },
    { property: "og:image", content: new URL("/icon-512.png?v=teal", SITE_ORIGIN).href },
    { name: "twitter:card", content: "summary" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: new URL("/icon-512.png?v=teal", SITE_ORIGIN).href },
  ];
}
