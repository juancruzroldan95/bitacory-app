// Run with node scripts/build-icons.mjs after changing the vector mark.
import { readFile, writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";

const assets = new URL("../public/", import.meta.url);
const svg = await readFile(new URL("favicon.svg", assets), "utf8");
const manifest = JSON.parse(await readFile(new URL("manifest.webmanifest", assets), "utf8"));
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ colorScheme: "light" });
  const icons = [...manifest.icons, { src: "/apple-touch-icon.png", sizes: "180x180" }];
  for (const { src, sizes, purpose } of icons) {
    const size = Number(sizes.split("x")[0]);
    const path = new URL(src.slice(1).split("?")[0], assets);
    // Keep the entire book inside the central 80% diameter for adaptive launchers.
    const width = Math.round(size * (purpose === "maskable" ? 0.56 : 0.7));
    const png = await page.evaluate(
      async ({ size, width, svg, background }) => {
        const mark = new Image();
        mark.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
        await mark.decode();
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = size;
        const ctx = canvas.getContext("2d", { alpha: false });
        ctx.fillStyle = background;
        ctx.fillRect(0, 0, size, size);
        const inset = (size - width) / 2;
        ctx.drawImage(mark, inset, inset, width, width);
        return canvas.toDataURL().split(",")[1];
      },
      { size, width, svg, background: manifest.background_color },
    );
    await writeFile(path, Buffer.from(png, "base64"));
  }
} finally {
  await browser.close();
}
