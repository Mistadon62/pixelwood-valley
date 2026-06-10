/**
 * Pixelwood Valley — map authoring aligned with Gowl itch.io showcases.
 *
 * Reference compositions (gowldev.itch.io/pixelwood-valley):
 *
 * | Update        | Zone           | Key elements |
 * |---------------|----------------|--------------|
 * | 1.1.3 Animals | Farm           | Barn, fenced pen, hay bales, trough, coop, animals inside |
 * | 1.1.3         | Mill           | Windmill, dirt path to door, crops flanking, sign, lamp |
 * | V1.1 Water    | Pond           | Rocky lake, water rocks, lily pads, bridge, waterfall |
 * | V1.1 Water    | Winter         | Snow cottage, lantern, frozen pond edge |
 * | V1.1.1 Town   | Market         | Wide plaza, stalls, crop boxes, carts, tents, lamps |
 * | V1.1.1 Town   | Square         | Well, benches, street lights flanking boulevard |
 * | V1.1.1        | Inn interior   | Tavern — 3 tables + bar shelf (interiorLayouts inn) |
 * | —             | Campsite       | Large tent, signpost, lantern, bulletin board, trees |
 *
 * Asset paths: assets/pixelwood/runtime/Pixelwood_Valley_1.1.3/
 * Setup: `pnpm setup:pixelwood-assets`
 *
 * ## Tile rules
 * - WATER → Water/Tiles sheet (not ground sheet)
 * - PATH_ALT → road autotile (dark asphalt only, never sidewalk col 1/7)
 * - Fences → buildRectFence() with corner frames (fenceAutotile.ts)
 * - BRIDGE → continuous map tiles, not scaled 160×80 prop
 */

export const PIXELWOOD_SHOWCASE_ZONES = [
  "farm",
  "mill",
  "market",
  "village",
  "pond",
  "winter",
  "campsite",
  "beach",
  "cave",
] as const;

export const PIXELWOOD_MAP_CHECKLIST = [
  "Spawn and all door tiles are walkable",
  "Animals inside farm pen; hay + trough placed",
  "Pond uses water sheet + rocks + lily pads + bridge + waterfall",
  "Market stalls show crop boxes; plaza paved",
  "Inn interior = tavern (3 tables + bar)",
  "Campsite has tent, signpost, lantern",
] as const;
