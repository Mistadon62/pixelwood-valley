import { TILE } from "@/lib/pixelwood/tiles";
import { ROAD_FRAME_BY_MASK } from "@/lib/pixelwood/roadAutotile";

export type TileFrame = {
  sheet: "ground" | "water" | "beach" | "winter" | "cave" | "road";
  col: number;
  row: number;
};

/**
 * 16×16 frame positions verified by per-tile pixel-average analysis.
 * Ground = Tile.png (15×12), Beach = Tiles.png (12×7),
 * Winter = Tile.png (14×15), Cave = Tiles.png (13×12).
 */
export const TILE_FRAMES: Record<number, TileFrame> = {
  [TILE.GRASS]:      { sheet: "ground", col: 5,  row: 0 }, // bright green (115,165,66)
  [TILE.GRASS_ALT]:  { sheet: "ground", col: 8,  row: 0 }, // medium green (88,130,53)
  [TILE.GRASS_DARK]: { sheet: "ground", col: 7,  row: 0 }, // dark green (79,117,49)
  [TILE.PATH]:       { sheet: "ground", col: 13, row: 3 }, // sandy dirt path (162,120,83)
  [TILE.PATH_ALT]:   { sheet: "ground", col: 0,  row: 0 }, // gray cobblestone road (120,121,128)
  [TILE.DIRT]:       { sheet: "ground", col: 12, row: 1 }, // warm orange-brown dirt (173,119,87)
  [TILE.SAND]:       { sheet: "beach",  col: 7,  row: 0 }, // light gray-beige sand (192,186,166)
  [TILE.WATER]:      { sheet: "water",  col: 12, row: 0 }, // deep lake (Water/Tiles sheet)
  [TILE.CLIFF]:      { sheet: "ground", col: 6,  row: 3 }, // brown rock face (109,57,37)
  [TILE.FLOWERS]:    { sheet: "ground", col: 11, row: 0 }, // olive-yellow meadow (118,144,67)
  [TILE.BRIDGE]:     { sheet: "ground", col: 0,  row: 8 }, // brown wood bridge (129,81,45)
  [TILE.CAVE_FLOOR]: { sheet: "cave",   col: 6,  row: 3 }, // dark cave floor (40,34,31)
  [TILE.BEACH]:      { sheet: "beach",  col: 7,  row: 1 }, // warm sandy beach (225,202,168)
  [TILE.SNOW]:       { sheet: "winter", col: 2,  row: 2 }, // icy snow white (164,204,215)
};

for (let mask = 0; mask <= 15; mask++) {
  const fr = ROAD_FRAME_BY_MASK[mask]!;
  TILE_FRAMES[TILE.ROAD_AUTO + mask] = { sheet: "road", col: fr.col, row: fr.row };
}

export const SOLID_TILES = new Set<number>([
  TILE.WATER,
  TILE.CLIFF,
  TILE.FLOWERS,
]);
