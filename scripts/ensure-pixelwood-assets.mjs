#!/usr/bin/env node
/** Ensure Pixelwood runtime assets exist under public/assets/pixelwood/runtime/. */
import { copyFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { execSync } from "node:child_process";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const runtime = join(root, "public/assets/pixelwood/runtime/Pixelwood_Valley_1.1.3");

const METRO_NORMALIZED = [
  ["interior/tiles.PNG", "interior/tiles_sheet.png"],
  ["Beach/Beach_umbrella/1.PNG", "Beach/Beach_umbrella/umbrella_1.png"],
];

function normalizeMetroAssets() {
  for (const [srcRel, destRel] of METRO_NORMALIZED) {
    const src = join(runtime, srcRel);
    const dest = join(runtime, destRel);
    if (existsSync(src) && !existsSync(dest)) copyFileSync(src, dest);
  }
}

const checks = [
  "public/assets/pixelwood/runtime/Pixelwood_Valley_1.1.3/Tiles/Tile.png",
  "public/assets/pixelwood/runtime/Pixelwood_Valley_1.1.3/Player_Character/Walk/Down.png",
];

const missing = checks.filter((rel) => !existsSync(join(root, rel)));
if (missing.length) {
  console.log("Missing Pixelwood assets:", missing.join(", "));
  console.log("Run: pnpm setup:assets  (needs Gowl zips in ~/Downloads)");
  execSync("node scripts/setup-pixelwood-assets.mjs", { cwd: root, stdio: "inherit" });
}
normalizeMetroAssets();
console.log("ensure-pixelwood-assets: ok");
