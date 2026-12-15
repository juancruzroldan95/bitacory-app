import { expect, test } from "@playwright/test";
import { BLOG_POSTS } from "../src/data/blogPosts";
import { articlePath } from "../src/data/site";

test("install icons use the Teal book and leave room for Android masks", async ({ page, request }) => {
  await page.goto("/");
  const manifestUrl = await page.locator('link[rel="manifest"]').getAttribute("href");
  const manifest = await (await request.get(manifestUrl!)).json();
  expect(manifest).toMatchObject({
    display: "standalone",
    start_url: "/app",
    theme_color: "#005f5a",
    background_color: "#f0fdfa",
  });
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", manifest.theme_color);
  const apple = page.locator('link[rel="apple-touch-icon"]');
  await expect(apple).toHaveAttribute("sizes", "180x180");
  const favicon = await page.locator('link[rel="icon"]').getAttribute("href");
  const svg = await (await request.get(favicon!)).text();
  expect(svg).toContain("#00bba7");
  expect(svg).toContain("#005f5a");
  const icons = [...manifest.icons, { src: await apple.getAttribute("href"), sizes: "180x180" }];
  expect(icons.map((i) => [i.sizes, i.purpose ?? "any"])).toEqual(
    expect.arrayContaining([
      ["180x180", "any"],
      ["192x192", "any"],
      ["512x512", "any"],
      ["512x512", "maskable"],
    ]),
  );
  for (const { src, sizes, purpose } of icons) {
    const stats = await page.evaluate(async (url) => {
      const img = new Image();
      img.src = url;
      await img.decode();
      const { width, height } = img;
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0);
      const pixels = ctx.getImageData(0, 0, width, height).data;
      let teal = 0,
        radius = 0;
      for (let i = 0; i < pixels.length; i += 4) {
        if (pixels[i + 3] !== 255) throw new Error("Transparent install icon");
        if (pixels[i] > 120) continue;
        if (pixels[i + 1] > pixels[i + 2]) teal++;
        const x = ((i / 4) % width) + 0.5;
        const y = Math.floor(i / 4 / width) + 0.5;
        radius = Math.max(radius, Math.hypot(x - width / 2, y - height / 2) / width);
      }
      return { size: width + "x" + height, coverage: teal / width / height, radius };
    }, src);
    expect(stats.size).toBe(sizes);
    expect(stats.coverage).toBeGreaterThan(0.14);
    if (purpose === "maskable") expect(stats.radius).toBeLessThan(0.4);
  }
});

test("public pages and sign-in share both Teal themes", async ({ page }) => {
  test.setTimeout(90000);
  for (const theme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: theme });
    for (const route of ["/", "/blog", articlePath(BLOG_POSTS[0].slug), "/auth/login"]) {
      await page.goto(route);
      await expect(page.locator("html")).toHaveClass(new RegExp(theme));
      await expect(page.locator("svg[data-brand-mark]").first()).toBeVisible();
      const colors = await page.evaluate(() => {
        const style = getComputedStyle(document.documentElement);
        return ["--primary", "--ring", "--logo-teal-from", "--logo-teal-to"].map((k) =>
          style.getPropertyValue(k).trim(),
        );
      });
      expect(colors[0]).toContain(theme === "dark" ? "181.912" : "188.216");
      expect(colors[1]).toEqual(colors[0]);
      expect(colors.slice(2)).toEqual(theme === "dark" ? ["#46ecd5", "#00bba7"] : ["#00bba7", "#005f5a"]);
    }
  }
});
