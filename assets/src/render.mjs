#!/usr/bin/env node
// Renders art.html to the PNGs the README and the repository settings use.
// usage: node render.mjs <path-to-playwright/index.mjs>
// Needs Chrome and the Avenir Next font (macOS), so it is run by hand, not in CI.
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const pw = process.argv[2];
if (!pw) {
  console.error("usage: node render.mjs <path-to-playwright/index.mjs>");
  process.exit(2);
}
const { chromium } = await import(pathToFileURL(path.resolve(pw)).href);
const here = path.dirname(fileURLToPath(import.meta.url));
const page = pathToFileURL(path.join(here, "art.html")).href;

const shots = [
  { file: "banner-light.png", theme: "light", kind: "banner", width: 1280, height: 360 },
  { file: "banner-dark.png", theme: "dark", kind: "banner", width: 1280, height: 360 },
  // GitHub's social preview is 1280 x 640 at 1x.
  { file: "social-preview.png", theme: "dark", kind: "social", width: 1280, height: 640, scale: 1 },
];

const browser = await chromium.launch({ channel: "chrome" });
for (const s of shots) {
  const ctx = await browser.newContext({ viewport: { width: s.width, height: s.height }, deviceScaleFactor: s.scale ?? 2 });
  const p = await ctx.newPage();
  await p.goto(`${page}?theme=${s.theme}&kind=${s.kind}`);
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: path.join(here, "..", s.file), clip: { x: 0, y: 0, width: s.width, height: s.height }, omitBackground: s.kind === "banner" });
  await ctx.close();
  console.log("wrote", s.file);
}
await browser.close();
