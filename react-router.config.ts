import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import type { Config } from "@react-router/dev/config";
import { publicPaths } from "./src/data/publicRoutes";
import { SITE_ORIGIN } from "./src/data/site";

export default {
  appDirectory: "src",
  ssr: false,
  prerender: publicPaths,
  async buildEnd({ reactRouterConfig }) {
    const urls = publicPaths.map((path) => `  <url><loc>${new URL(path, SITE_ORIGIN).href}</loc></url>`);
    const sitemap = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...urls,
      "</urlset>",
      "",
    ].join("\n");
    await writeFile(resolve(reactRouterConfig.buildDirectory, "client", "sitemap.xml"), sitemap);
  },
} satisfies Config;
