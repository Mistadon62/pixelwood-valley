#!/usr/bin/env node
/**
 * Extract Pixelwood Valley asset packs into assets/pixelwood/runtime/.
 *
 *   pnpm setup:pixelwood-assets
 *
 * Expects zips in ~/Downloads (or pass paths as args).
 */
import { copyFileSync, createWriteStream, existsSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { pipeline } from "node:stream/promises";
import { execSync } from "node:child_process";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const runtime = join(root, "public/assets/pixelwood/runtime");
const tmp = join(root, ".tmp-pixelwood");
const home = process.env.HOME ?? "";

const DEFAULT_ZIPS = [
  join(home, "Downloads/Pixelwood Valley 1.1.3 2.zip"),
  join(home, "Downloads/Pixelwood Valley UI Expansion 1.2.zip"),
  join(home, "Downloads/Pixelwood Valley Icon Pack 1.0.zip"),
];

const PHASER_URL = "https://cdn.jsdelivr.net/npm/phaser@3.80.1/dist/phaser.min.js";
const PHASER_DEST = join(runtime, "phaser.min.js");

function unzip(zipPath, destDir) {
  mkdirSync(destDir, { recursive: true });
  execSync(`unzip -qo "${zipPath}" -d "${destDir}"`, { stdio: "inherit" });
}

function flattenIntoRuntime(extractDir, prefix = "") {
  if (!existsSync(extractDir)) return;
  for (const entry of readdirSync(extractDir, { withFileTypes: true })) {
    const src = join(extractDir, entry.name);
    if (entry.isDirectory()) {
      flattenIntoRuntime(src, prefix ? `${prefix}/${entry.name}` : entry.name);
      continue;
    }
    if (!/\.(png|PNG|ogg|wav|txt)$/i.test(entry.name)) continue;
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    const dest = join(runtime, rel.replace(/\s+/g, "_"));
    mkdirSync(dirname(dest), { recursive: true });
    copyFileSync(src, dest);
  }
}

async function downloadPhaser() {
  if (existsSync(PHASER_DEST)) return;
  mkdirSync(dirname(PHASER_DEST), { recursive: true });
  const res = await fetch(PHASER_URL);
  if (!res.ok) throw new Error(`Phaser download failed: ${res.status}`);
  await pipeline(res.body, createWriteStream(PHASER_DEST));
}

async function main() {
  const zips = process.argv.slice(2).length ? process.argv.slice(2) : DEFAULT_ZIPS;
  mkdirSync(runtime, { recursive: true });
  rmSync(tmp, { recursive: true, force: true });
  mkdirSync(tmp, { recursive: true });

  for (const zip of zips) {
    if (!existsSync(zip)) {
      console.warn("Skip missing zip:", zip);
      continue;
    }
    console.log("Extracting", zip);
    const dest = join(tmp, zip.replace(/[^\w.-]+/g, "_"));
    unzip(zip, dest);
    flattenIntoRuntime(dest);
  }

  await downloadPhaser();
  copyFileSync(PHASER_DEST, join(runtime, "phaser.bin"));
  const count = readdirSync(runtime, { recursive: true }).filter((f) => String(f).endsWith(".png")).length;
  console.log(`Pixelwood runtime ready — ${count} PNG files in assets/pixelwood/runtime/`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
