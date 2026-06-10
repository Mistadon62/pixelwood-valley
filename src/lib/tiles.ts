/** Ground layer tile ids → resolved in tileFrames.ts */
export const TILE = {
  GRASS: 0,
  GRASS_ALT: 1,
  GRASS_DARK: 2,
  PATH: 3,
  PATH_ALT: 4,
  DIRT: 5,
  SAND: 6,
  WATER: 7,
  CLIFF: 8,
  FLOWERS: 9,
  BRIDGE: 10,
  CAVE_FLOOR: 11,
  BEACH: 12,
  SNOW: 13,
  /** Autotiled cobblestone — base + 4-bit neighbor mask (0–15). */
  ROAD_AUTO: 20,
  ROAD_AUTO_END: 35,
} as const;

export type TileId = (typeof TILE)[keyof typeof TILE];
