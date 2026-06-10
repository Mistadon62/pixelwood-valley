#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const checks = [
  "src/lib/mapData.ts",
  "src/lib/gameHtml.ts",
  "public/phaser.min.js",
  "public/assets/pixelwood/runtime/Pixelwood_Valley_1.1.3/Tiles/Tile.png",
];

for (const rel of checks) {
  if (!existsSync(join(root, rel))) {
    console.error("validate: missing", rel);
    process.exit(1);
  }
}

const html = readFileSync(join(root, "src/lib/gameHtml.ts"), "utf8");
if (!html.includes("OutdoorScene")) {
  console.error("validate: gameHtml missing OutdoorScene");
  process.exit(1);
}

console.log("validate: ok");
