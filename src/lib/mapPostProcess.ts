import { MAP_COLS, MAP_ROWS } from "@/lib/pixelwood/constants";
import { ROAD_FRAME_BY_MASK, roadNeighborMask } from "@/lib/pixelwood/roadAutotile";
import { TILE } from "@/lib/pixelwood/tiles";

const GRASS_LIKE = new Set<number>([TILE.GRASS, TILE.GRASS_ALT, TILE.GRASS_DARK, TILE.FLOWERS]);

function isCobbleRoad(id: number): boolean {
  return id === TILE.PATH_ALT || (id >= TILE.ROAD_AUTO && id <= TILE.ROAD_AUTO_END);
}

function isAnyRoad(id: number): boolean {
  return id === TILE.PATH || isCobbleRoad(id) || id === TILE.BRIDGE;
}

/** Replace flat cobblestone fills with autotiled road frames. */
export function applyRoadAutotiles(map: number[][]): void {
  const pending: { x: number; y: number; mask: number }[] = [];
  for (let y = 0; y < MAP_ROWS; y++) {
    for (let x = 0; x < MAP_COLS; x++) {
      if (map[y]![x] !== TILE.PATH_ALT) continue;
      pending.push({ x, y, mask: roadNeighborMask(map, x, y, isAnyRoad) });
    }
  }
  for (const { x, y, mask } of pending) {
    map[y]![x] = TILE.ROAD_AUTO + mask;
  }
}

/** Sand ring around open water so ponds read as natural shorelines. */
export function applyWaterShores(map: number[][]): void {
  const shore: { x: number; y: number }[] = [];
  for (let y = 0; y < MAP_ROWS; y++) {
    for (let x = 0; x < MAP_COLS; x++) {
      if (!GRASS_LIKE.has(map[y]![x]!)) continue;
      const touchesWater =
        map[y - 1]?.[x] === TILE.WATER ||
        map[y + 1]?.[x] === TILE.WATER ||
        map[y]?.[x - 1] === TILE.WATER ||
        map[y]?.[x + 1] === TILE.WATER;
      if (touchesWater) shore.push({ x, y });
    }
  }
  for (const { x, y } of shore) {
    map[y]![x] = TILE.SAND;
  }
}

/** Blend snow grove edge into valley grass. */
export function applySnowEdge(map: number[][]): void {
  for (let y = 0; y < MAP_ROWS; y++) {
    for (let x = 0; x < MAP_COLS; x++) {
      if (map[y]![x] !== TILE.SNOW) continue;
      const nearGrass =
        GRASS_LIKE.has(map[y - 1]?.[x] ?? -1) ||
        GRASS_LIKE.has(map[y + 1]?.[x] ?? -1) ||
        GRASS_LIKE.has(map[y]?.[x - 1] ?? -1) ||
        GRASS_LIKE.has(map[y]?.[x + 1] ?? -1);
      if (nearGrass && (x + y) % 3 === 0) {
        map[y]![x] = TILE.GRASS_ALT;
      }
    }
  }
}

export function postProcessOutdoorMap(map: number[][]): number[][] {
  applyWaterShores(map);
  applySnowEdge(map);
  applyRoadAutotiles(map);
  return map;
}

export { ROAD_FRAME_BY_MASK, isCobbleRoad };
