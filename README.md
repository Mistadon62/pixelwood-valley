# Pixelwood Valley (standalone)

Browser-playable **Pixelwood Valley** extracted from VentPack for map work on Replit (or anywhere).

Phaser runs in an iframe; map / props / zones live in `src/lib/` — same logic as the mobile Reset Room beta route.

## Quick start

```bash
pnpm install
pnpm setup:assets   # once — needs Gowl zips in ~/Downloads (see below)
pnpm dev
```

Open the URL shown (default `http://localhost:5173`). Use **arrow keys** or the on-screen D-pad.

## Gowl asset pack

The repo includes **Phaser only**. Sprites are not committed (license/size).

1. Download from [gowldev.itch.io/pixelwood-valley](https://gowldev.itch.io/pixelwood-valley):
   - `Pixelwood Valley 1.1.3 2.zip`
   - (optional) UI Expansion, Icon Pack
2. Place zips in `~/Downloads` **or** pass paths:
   ```bash
   pnpm setup:assets ~/Downloads/Pixelwood\ Valley\ 1.1.3\ 2.zip
   ```
3. Assets extract to `public/assets/pixelwood/runtime/`

On **Replit**: upload the zips to the Repl filesystem, then run `pnpm setup:assets /path/to/zip`.

## Replit

This Repl is configured as a **Vite static web** project:

- **Run**: `pnpm dev` (uses `$PORT`)
- **Build**: `pnpm build` → `dist/` for deployment

After importing this repo, run `pnpm setup:assets` once with the Gowl zip uploaded.

## Map authoring

See `src/lib/howTo.ts` for Gowl itch.io showcase notes (farm, mill, market, pond, winter, campsite).

Edit **`src/lib/mapData.ts`** for layout, then refresh the browser.

Workflow:

1. Change `mapData.ts` / props / NPCs
2. `pnpm dev` — hot reload for shell; refresh iframe for map changes
3. When happy, copy changes back to VentPack:
   `artifacts/ventpack-mobile/lib/pixelwood/mapData.ts`

## Sync with VentPack mobile

| This repo | VentPack mobile |
|-----------|-----------------|
| `src/lib/*.ts` | `artifacts/ventpack-mobile/lib/pixelwood/` |
| `public/assets/...` | `artifacts/ventpack-mobile/assets/pixelwood/runtime/` |

Mobile-only wrappers stay in VentPack (`components/pixelwood/`, Expo WebView, `assetRegistry` with `require()`).

## Scripts

| Command | Purpose |
|---------|---------|
| `pnpm dev` | Dev server + ensure assets |
| `pnpm build` | Production build |
| `pnpm setup:assets` | Extract Gowl zips |
| `pnpm validate` | Sanity check files |
