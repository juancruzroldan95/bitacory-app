import { expect, test } from "@playwright/test";
import { BLOG_POSTS } from "../src/data/blogPosts";
import { articlePath, SITE_ORIGIN } from "../src/data/site";

test.use({ javaScriptEnabled: false });

test("ships public pages, distinct metadata and a sitemap without JavaScript", async ({ page, request }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page).toHaveTitle(/Diario personal/);
  await page.goto("/blog");
  await expect(page).toHaveTitle(/Blog de Bitacory/);

  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBeTruthy();
  expect(await sitemap.text()).toContain(`<loc>${SITE_ORIGIN}/</loc>`);

  for (const post of BLOG_POSTS) {
    const path = articlePath(post.slug);
    await expect((await page.goto(path))?.status()).toBe(200);
    await expect(page.getByRole("heading", { name: post.title, exact: true })).toBeVisible();
    await expect(page).toHaveTitle(`${post.title} | Bitacory`);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", post.excerpt);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", SITE_ORIGIN + path);
    expect(await sitemap.text()).toContain(`<loc>${SITE_ORIGIN}${path}</loc>`);
  }
});

test("returns a real 404 for missing articles and serves the private shell and app icon", async ({ request }) => {
  expect((await request.get("/blog/articulo-inexistente")).status()).toBe(404);
  const app = await request.get("/app/notes/nota-de-prueba");
  expect(app.ok()).toBeTruthy();
  expect(app.headers()["x-robots-tag"]).toBe("noindex");
  expect(await app.text()).toContain("Cargando Bitacory");
  expect((await request.get("/apple-touch-icon.png")).headers()["content-type"]).toContain("image/png");
  expect((await (await request.get("/manifest.webmanifest")).json()).start_url).toBe("/app");
});
