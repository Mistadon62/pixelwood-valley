import { PIXELWOOD_ASSET_URLS, type PixelwoodAssetKey } from "./assetRegistry";

export type ResolvedPixelwoodAssets = Record<PixelwoodAssetKey, string> & {
  phaserInline?: string;
};

/** Resolve asset URLs for the browser (files live under public/assets/pixelwood/runtime). */
export async function loadPixelwoodAssets(): Promise<ResolvedPixelwoodAssets> {
  const out = { ...PIXELWOOD_ASSET_URLS } as ResolvedPixelwoodAssets;
  try {
    const res = await fetch("/phaser.min.js");
    if (res.ok) out.phaserInline = await res.text();
  } catch {
    /* gameHtml falls back to loading phaser from /phaser.min.js */
  }
  out.phaser = "/phaser.min.js";
  return out;
}
