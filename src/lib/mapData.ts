import { MAP_COLS, MAP_ROWS } from "@/lib/pixelwood/constants";
import { buildRectFence } from "@/lib/pixelwood/fenceAutotile";
import { postProcessOutdoorMap } from "@/lib/pixelwood/mapPostProcess";
import { TILE } from "@/lib/pixelwood/tiles";
import type { PixelwoodAnimal, PixelwoodBuilding, PixelwoodNpc, PixelwoodProp } from "@/lib/pixelwood/types";

export const SPAWN = { x: 39, y: 28 };

function fillRect(map: number[][], x: number, y: number, w: number, h: number, tile: number) {
  for (let row = y; row < y + h; row++) {
    for (let col = x; col < x + w; col++) {
      if (map[row]?.[col] !== undefined) map[row]![col] = tile;
    }
  }
}

function grassVariant(col: number, row: number): number {
  const n = (col * 7 + row * 13) % 7;
  if (n === 0) return TILE.GRASS_ALT;
  if (n === 1) return TILE.GRASS_DARK;
  return TILE.GRASS;
}

/** Wooden fence segments — see fenceAutotile.ts for frame layout. */
function fenceProps(
  idPrefix: string,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  gaps: Set<string> = new Set(),
): PixelwoodProp[] {
  return buildRectFence(x0, y0, x1, y1, gaps).map((seg) => ({
    id: `${idPrefix}_${seg.x}_${seg.y}`,
    type: "fence" as const,
    x: seg.x,
    y: seg.y,
    imageKey: "fence_sheet" as const,
    frame: seg.frame,
    solid: true,
  }));
}

export function buildOutdoorMap(): number[][] {
  const map: number[][] = Array.from({ length: MAP_ROWS }, (_, row) =>
    Array.from({ length: MAP_COLS }, (_, col) => grassVariant(col, row)),
  );

  // --- Map edge tree buffer (north & west forest rim) ---
  for (let col = 0; col < MAP_COLS; col++) {
    if (col < 24 || col > 52) map[0]![col] = TILE.GRASS_DARK;
    if (col < 4) map[1]![col] = TILE.GRASS_DARK;
  }
  for (let row = 0; row < 12; row++) {
    map[row]![0] = TILE.GRASS_DARK;
    map[row]![1] = TILE.GRASS_ALT;
  }

  // --- Winter grove (north-west) ---
  fillRect(map, 2, 2, 20, 17, TILE.SNOW);
  fillRect(map, 8, 7, 7, 7, TILE.WATER);

  // --- Farm plots (west) — mill showcase: crops flank the lane ---
  fillRect(map, 8, 22, 4, 4, TILE.DIRT);
  fillRect(map, 13, 22, 4, 4, TILE.DIRT);
  fillRect(map, 8, 27, 4, 4, TILE.DIRT);
  fillRect(map, 13, 27, 4, 4, TILE.DIRT);
  fillRect(map, 8, 32, 4, 4, TILE.DIRT);
  fillRect(map, 13, 32, 4, 4, TILE.DIRT);
  // Lane to mill door (showcase: dirt path to windmill)
  fillRect(map, 12, 21, 1, 9, TILE.PATH);
  fillRect(map, 18, 28, 2, 2, TILE.PATH);
  fillRect(map, 7, 26, 11, 1, TILE.PATH);
  fillRect(map, 7, 31, 11, 1, TILE.PATH);
  // Wildflowers around mill (showcase ground detail)
  for (const [cx, cy] of [
    [16, 24], [21, 24], [16, 31], [21, 31], [15, 27], [22, 27],
  ] as const) {
    map[cy]![cx] = TILE.FLOWERS;
  }

  // --- Farm lane → village (dirt path meets cobble at crossroads) ---
  fillRect(map, 17, 28, 21, 2, TILE.PATH);
  fillRect(map, 17, 26, 6, 1, TILE.PATH);
  fillRect(map, 22, 26, 1, 3, TILE.PATH);

  // --- Winter path → market ---
  fillRect(map, 21, 17, 9, 1, TILE.PATH);

  // --- Market courtyard paving (V1.1.1 town square) ---
  fillRect(map, 29, 15, 22, 4, TILE.PATH_ALT);
  fillRect(map, 31, 14, 18, 1, TILE.PATH_ALT);

  // --- Main boulevard (NS cobblestone through town center) ---
  fillRect(map, 38, 13, 3, 32, TILE.PATH_ALT);

  // --- Main crossroads (EW cobblestone) ---
  fillRect(map, 26, 27, 28, 4, TILE.PATH_ALT);

  // --- Building side paths (dirt lanes off the boulevard) ---
  fillRect(map, 32, 22, 6, 1, TILE.PATH);
  fillRect(map, 41, 22, 3, 1, TILE.PATH);
  fillRect(map, 32, 34, 6, 1, TILE.PATH);
  fillRect(map, 41, 34, 3, 1, TILE.PATH);
  fillRect(map, 32, 42, 6, 1, TILE.PATH);
  fillRect(map, 41, 42, 3, 1, TILE.PATH);

  // --- South lane (village → cave & beach) ---
  fillRect(map, 38, 45, 3, 8, TILE.PATH_ALT);
  fillRect(map, 17, 50, 21, 1, TILE.PATH);
  fillRect(map, 41, 50, 14, 1, TILE.PATH);

  // --- Pond (east) — rocky lake + feeder (Water update showcase) ---
  fillRect(map, 56, 20, 18, 22, TILE.WATER);
  fillRect(map, 58, 18, 14, 2, TILE.WATER);
  fillRect(map, 72, 15, 5, 5, TILE.WATER);
  fillRect(map, 74, 20, 3, 8, TILE.WATER);
  // Walkable bridge across west bank
  for (let x = 52; x <= 57; x++) map[29]![x] = TILE.BRIDGE;

  // --- Beach (south-east) — sand approach from south lane ---
  fillRect(map, 55, 44, 24, 2, TILE.SAND);
  fillRect(map, 55, 46, 24, 12, TILE.BEACH);
  fillRect(map, 58, 52, 20, 6, TILE.WATER);
  fillRect(map, 54, 49, 3, 6, TILE.SAND);
  fillRect(map, 54, 50, 1, 4, TILE.PATH);
  fillRect(map, 48, 42, 2, 1, TILE.PATH);

  // --- Cave (south-west) ---
  fillRect(map, 3, 43, 18, 15, TILE.CLIFF);
  fillRect(map, 5, 45, 12, 11, TILE.CAVE_FLOOR);

  // --- Village building yards (dirt paths behind houses) ---
  fillRect(map, 29, 20, 8, 2, TILE.DIRT);
  fillRect(map, 29, 32, 8, 2, TILE.DIRT);
  fillRect(map, 29, 40, 8, 2, TILE.DIRT);
  fillRect(map, 44, 20, 8, 2, TILE.DIRT);
  fillRect(map, 44, 32, 8, 2, TILE.DIRT);
  fillRect(map, 44, 40, 8, 2, TILE.DIRT);

  // --- Campsite clearing (south meadow — forest camp showcase) ---
  fillRect(map, 44, 43, 12, 6, TILE.GRASS_ALT);
  for (const [cx, cy] of [[45, 44], [50, 45], [54, 44], [48, 48]] as const) {
    map[cy]![cx] = TILE.FLOWERS;
  }

  // --- South meadow (natural grass) ---
  for (let row = 43; row < 52; row++) {
    for (let col = 43; col < 56; col++) {
      if ((col + row) % 9 === 0) map[row]![col] = TILE.GRASS_ALT;
    }
  }

  return postProcessOutdoorMap(map);
}

export const OUTDOOR_MAP = buildOutdoorMap();

export const BUILDINGS: PixelwoodBuilding[] = [
  // ── Market district (north of village) ──────────────────────────────────────
  {
    id: "shop",
    kind: "shop",
    name: "Valley Market",
    x: 33,
    y: 13,
    imageKey: "house_8_1",
    doorX: 35,
    doorY: 17,
    interiorId: "shop",
    zone: "market",
  },
  {
    id: "guildhouse",
    kind: "shop",
    name: "Adventurers Guild",
    x: 41,
    y: 13,
    imageKey: "house_7_1",
    doorX: 43,
    doorY: 17,
    interiorId: "guildhouse",
    zone: "market",
  },
  // ── Upper village (either side of NS road) ──────────────────────────────────
  {
    id: "cottage",
    kind: "cottage",
    name: "Willow Cottage",
    x: 30,
    y: 19,
    imageKey: "house_1_1",
    doorX: 32,
    doorY: 22,
    interiorId: "cottage",
    zone: "village",
  },
  {
    id: "teahouse",
    kind: "teahouse",
    name: "Quiet Teahouse",
    x: 41,
    y: 19,
    imageKey: "house_5_1",
    doorX: 43,
    doorY: 22,
    interiorId: "teahouse",
    zone: "village",
  },
  // ── Mid village (flanking the crossroads) ───────────────────────────────────
  {
    id: "library",
    kind: "library",
    name: "Hearth Library",
    x: 30,
    y: 31,
    imageKey: "house_2_1",
    doorX: 32,
    doorY: 34,
    interiorId: "library",
    zone: "village",
  },
  {
    id: "blacksmith",
    kind: "blacksmith",
    name: "Ember Forge",
    x: 41,
    y: 31,
    imageKey: "house_15_1",
    doorX: 43,
    doorY: 34,
    interiorId: "blacksmith",
    zone: "blacksmith",
  },
  // ── South village ────────────────────────────────────────────────────────────
  {
    id: "herbalist",
    kind: "cottage",
    name: "Herb Garden",
    x: 30,
    y: 39,
    imageKey: "house_3_1",
    doorX: 32,
    doorY: 42,
    interiorId: "herbalist",
    zone: "village",
  },
  {
    id: "inn",
    kind: "inn",
    name: "Traveler's Rest",
    x: 41,
    y: 39,
    imageKey: "house_20_1",
    doorX: 43,
    doorY: 42,
    interiorId: "inn",
    zone: "inn",
  },
  // ── Farm (west) ──────────────────────────────────────────────────────────────
  {
    id: "barn",
    kind: "barn",
    name: "Sunrise Barn",
    x: 5,
    y: 18,
    imageKey: "barn",
    doorX: 7,
    doorY: 22,
    interiorId: "barn",
    zone: "farm",
  },
  {
    id: "mill",
    kind: "mill",
    name: "Stone Mill",
    x: 17,
    y: 25,
    imageKey: "mill",
    doorX: 19,
    doorY: 29,
    interiorId: "mill",
    zone: "farm",
  },
];

export const NPCS: PixelwoodNpc[] = [
  { id: "elder", name: "Elder Maple", x: 39, y: 28, sheetKey: "npc_1", wanderRadius: 2 },
  { id: "farmer", name: "Rowan", x: 12, y: 28, sheetKey: "npc_2", wanderRadius: 3 },
  { id: "fisher", name: "Cove", x: 58, y: 28, sheetKey: "npc_3", wanderRadius: 2 },
  { id: "merchant", name: "Piper", x: 39, y: 15, sheetKey: "npc_4", wanderRadius: 2 },
  { id: "smith", name: "Anvil", x: 43, y: 33, sheetKey: "npc_5", wanderRadius: 2 },
  { id: "child", name: "Lily", x: 33, y: 16, sheetKey: "npc_6", wanderRadius: 4 },
  { id: "bard", name: "Sable", x: 36, y: 28, sheetKey: "npc_7", wanderRadius: 3 },
  { id: "herbalist_npc", name: "Fern", x: 31, y: 41, sheetKey: "npc_8", wanderRadius: 2 },
  { id: "visitor", name: "Wren", x: 46, y: 16, sheetKey: "npc_5", wanderRadius: 3 },
];

export const ANIMALS: PixelwoodAnimal[] = [
  // Inside farm pen (Animal Update 1.1.3 showcase)
  { id: "cow1", type: "cow", x: 10, y: 24 },
  { id: "cow2", type: "cow2", x: 14, y: 25 },
  { id: "sheep1", type: "sheep", x: 11, y: 28 },
  { id: "sheep2", type: "sheep", x: 15, y: 30 },
  { id: "chicken1", type: "chicken", x: 9, y: 32 },
  { id: "chicken2", type: "chicken", x: 13, y: 33 },
  { id: "chicken3", type: "chicken", x: 11, y: 31 },
];

export const PROPS: PixelwoodProp[] = buildWorldProps();

function buildWorldProps(): PixelwoodProp[] {
  const props: PixelwoodProp[] = [
  // ── Market district (V1.1.1 — stalls, carts, crop boxes) ─────────────────
  { id: "tent1",  type: "structure", x: 32, y: 14, imageKey: "structure_tent_1" },
  { id: "tent2",  type: "structure", x: 47, y: 14, imageKey: "structure_tent_2" },
  { id: "tent3",  type: "structure", x: 37, y: 13, imageKey: "structure_tent_3" },
  { id: "tent4",  type: "structure", x: 42, y: 13, imageKey: "structure_tent_4" },
  { id: "stall1", type: "structure", x: 35, y: 16, imageKey: "structure_shop_1" },
  { id: "stall2", type: "structure", x: 44, y: 16, imageKey: "structure_shop_2" },
  { id: "stall3", type: "structure", x: 31, y: 16, imageKey: "structure_shop_3" },
  { id: "stall4", type: "structure", x: 48, y: 16, imageKey: "structure_shop_4" },
  { id: "cart1",  type: "cart",      x: 34, y: 15, imageKey: "cart_1" },
  { id: "cart2",  type: "cart",      x: 45, y: 15, imageKey: "town_cart_2" },
  { id: "cart3",  type: "cart",      x: 40, y: 14, imageKey: "town_cart_3" },
  { id: "cbox1",  type: "sign",      x: 34, y: 16, imageKey: "crop_box_1" },
  { id: "cbox2",  type: "sign",      x: 35, y: 16, imageKey: "crop_box_2" },
  { id: "cbox3",  type: "sign",      x: 44, y: 16, imageKey: "crop_box_3" },
  { id: "cbox4",  type: "sign",      x: 45, y: 16, imageKey: "crop_box_4" },
  { id: "cbox5",  type: "sign",      x: 32, y: 16, imageKey: "crop_box_5" },

  // ── Town square (well, benches, lamps — town plaza showcase) ───────────────
  { id: "well1",   type: "structure", x: 39, y: 26, imageKey: "structure_well" },
  { id: "bench1",  type: "sign",      x: 36, y: 26, imageKey: "town_seat" },
  { id: "bench2",  type: "sign",      x: 43, y: 26, imageKey: "town_seat" },
  { id: "bench3",  type: "sign",      x: 33, y: 15, imageKey: "town_seat" },
  { id: "bench4",  type: "sign",      x: 46, y: 15, imageKey: "town_seat" },
  { id: "light1",  type: "sign",      x: 37, y: 20, imageKey: "street_light" },
  { id: "light2",  type: "sign",      x: 41, y: 20, imageKey: "street_light" },
  { id: "light3",  type: "sign",      x: 37, y: 36, imageKey: "street_light" },
  { id: "light4",  type: "sign",      x: 41, y: 36, imageKey: "street_light" },
  { id: "light5",  type: "sign",      x: 37, y: 28, imageKey: "street_light" },
  { id: "light6",  type: "sign",      x: 41, y: 28, imageKey: "street_light" },
  { id: "light7",  type: "sign",      x: 37, y: 44, imageKey: "street_light" },
  { id: "light8",  type: "sign",      x: 41, y: 44, imageKey: "street_light" },
  { id: "light9",  type: "sign",      x: 30, y: 15, imageKey: "street_light" },
  { id: "light10", type: "sign",      x: 49, y: 15, imageKey: "street_light" },

  // ── Trees flanking village road ────────────────────────────────────────────
  { id: "tree_v1", type: "tree", x: 28, y: 20, imageKey: "tree_1" },
  { id: "tree_v2", type: "tree", x: 28, y: 26, imageKey: "tree_2" },
  { id: "tree_v3", type: "tree", x: 46, y: 20, imageKey: "tree_3" },
  { id: "tree_v4", type: "tree", x: 46, y: 26, imageKey: "tree_4" },
  { id: "tree_v5", type: "tree", x: 28, y: 33, imageKey: "tree_1" },
  { id: "tree_v6", type: "tree", x: 46, y: 33, imageKey: "tree_2" },
  { id: "tree_v7", type: "tree", x: 28, y: 41, imageKey: "tree_6" },
  { id: "tree_v8", type: "tree", x: 46, y: 41, imageKey: "tree_3" },

  // ── Winter grove (snow cottage showcase) ───────────────────────────────────
  { id: "tree_w1",     type: "tree",      x: 3,  y: 3,  imageKey: "tree_5",        solid: true },
  { id: "tree_w2",     type: "tree",      x: 7,  y: 4,  imageKey: "tree_5",        solid: true },
  { id: "tree_w3",     type: "tree",      x: 13, y: 3,  imageKey: "tree_5",        solid: true },
  { id: "tree_w4",     type: "tree",      x: 18, y: 5,  imageKey: "tree_5",        solid: true },
  { id: "tree_w5",     type: "tree",      x: 4,  y: 16, imageKey: "tree_5",        solid: true },
  { id: "tree_w6",     type: "tree",      x: 20, y: 14, imageKey: "tree_5",        solid: true },
  { id: "w_barn",      type: "structure", x: 15, y: 9,  imageKey: "winter_barn" },
  { id: "w_light",     type: "sign",      x: 14, y: 11, imageKey: "street_light" },
  { id: "w_rock1",     type: "sign",      x: 4,  y: 5,  imageKey: "winter_rock_1" },
  { id: "w_rock2",     type: "sign",      x: 18, y: 4,  imageKey: "winter_rock_2" },
  { id: "w_rock3",     type: "sign",      x: 19, y: 12, imageKey: "winter_rock_3" },
  { id: "w_rock4",     type: "sign",      x: 5,  y: 13, imageKey: "winter_rock_4" },

  // ── North map border trees ─────────────────────────────────────────────────
  { id: "tree_n1", type: "tree", x: 25, y: 5,  imageKey: "tree_1" },
  { id: "tree_n2", type: "tree", x: 31, y: 4,  imageKey: "tree_2" },
  { id: "tree_n3", type: "tree", x: 52, y: 5,  imageKey: "tree_4" },
  { id: "tree_n4", type: "tree", x: 62, y: 6,  imageKey: "tree_3" },
  { id: "tree_n5", type: "tree", x: 70, y: 4,  imageKey: "tree_1" },

  // ── Pond (Water update — rocks, lily pads, waterfall) ──────────────────────
  { id: "tree_p1",  type: "tree", x: 53, y: 21, imageKey: "tree_3" },
  { id: "tree_p2",  type: "tree", x: 53, y: 36, imageKey: "tree_4" },
  { id: "tree_p3",  type: "tree", x: 75, y: 25, imageKey: "tree_6" },
  { id: "tree_p4",  type: "tree", x: 75, y: 40, imageKey: "tree_2" },
  { id: "wrock1",   type: "rock", x: 55, y: 22, imageKey: "water_rock_3" },
  { id: "wrock2",   type: "rock", x: 55, y: 38, imageKey: "water_rock_4" },
  { id: "wrock3",   type: "rock", x: 74, y: 28, imageKey: "water_rock_1" },
  { id: "wrock4",   type: "rock", x: 57, y: 40, imageKey: "water_rock_2" },
  { id: "rock_p1",  type: "sign", x: 54, y: 24, imageKey: "rock_4" },
  { id: "rock_p2",  type: "sign", x: 54, y: 38, imageKey: "rock_5" },
  { id: "rock_p3",  type: "sign", x: 76, y: 29, imageKey: "rock_6" },
  { id: "wdot1", type: "sign", x: 58, y: 24, imageKey: "water_dot1" },
  { id: "wdot2", type: "sign", x: 63, y: 30, imageKey: "water_dot2" },
  { id: "wdot3", type: "sign", x: 68, y: 26, imageKey: "water_dot3" },
  { id: "wdot4", type: "sign", x: 60, y: 37, imageKey: "water_dot4" },
  { id: "wdot5", type: "sign", x: 71, y: 33, imageKey: "water_dot5" },
  { id: "wdot6", type: "sign", x: 65, y: 22, imageKey: "water_dot4" },
  { id: "wdot7", type: "sign", x: 70, y: 38, imageKey: "water_dot2" },

  // ── Waterfall ──────────────────────────────────────────────────────────────
  { id: "waterfall1", type: "waterfall", x: 72, y: 19, imageKey: "waterfall" },

  // ── Chests ─────────────────────────────────────────────────────────────────
  { id: "chest1", type: "chest", x: 75, y: 32, imageKey: "chest_1" },
  { id: "chest2", type: "chest", x: 8,  y: 50, imageKey: "chest_2" },

  // ── Cave entrance and interior details ─────────────────────────────────────
  { id: "cave1",       type: "cave_entrance", x: 9,  y: 47, imageKey: "cave_entrance", solid: true },
  { id: "cave_rock1",  type: "sign",          x: 6,  y: 47, imageKey: "cave_rock_1" },
  { id: "cave_rock2",  type: "sign",          x: 14, y: 48, imageKey: "cave_rock_2" },
  { id: "cave_rock3",  type: "sign",          x: 7,  y: 53, imageKey: "cave_rock_3" },
  { id: "cave_rock4",  type: "sign",          x: 13, y: 52, imageKey: "cave_rock_4" },
  { id: "ore_coal",    type: "sign",          x: 10, y: 49, imageKey: "cave_ore_coal" },
  { id: "ore_iron",    type: "sign",          x: 15, y: 51, imageKey: "cave_ore_iron" },
  { id: "ore_gold",    type: "sign",          x: 13, y: 54, imageKey: "cave_ore_gold" },
  { id: "ore_diamond", type: "sign",          x: 7,  y: 55, imageKey: "cave_ore_diamond" },

  // ── Cliff face rocks (outside cave) ────────────────────────────────────────
  { id: "rock_c1", type: "sign", x: 4,  y: 44, imageKey: "rock_1" },
  { id: "rock_c2", type: "sign", x: 19, y: 44, imageKey: "rock_2" },
  { id: "rock_c3", type: "sign", x: 5,  y: 56, imageKey: "rock_3" },

  // ── Farm (Animal Update 1.1.3 — hay, trough, coop, crops) ───────────────────
  { id: "crop1", type: "crop", x: 9,  y: 23, imageKey: "crop" },
  { id: "crop2", type: "crop", x: 10, y: 23, imageKey: "crop" },
  { id: "crop3", type: "crop", x: 14, y: 23, imageKey: "crop" },
  { id: "crop4", type: "crop", x: 15, y: 23, imageKey: "crop" },
  { id: "crop5", type: "crop", x: 9,  y: 29, imageKey: "crop" },
  { id: "crop6", type: "crop", x: 14, y: 29, imageKey: "crop" },
  { id: "crop7", type: "crop", x: 9,  y: 33, imageKey: "crop" },
  { id: "crop8", type: "crop", x: 14, y: 33, imageKey: "crop" },
  { id: "hay1",  type: "sign", x: 8,  y: 22, imageKey: "hay_bale_1" },
  { id: "hay2",  type: "sign", x: 15, y: 22, imageKey: "hay_bale_2" },
  { id: "hay3",  type: "sign", x: 8,  y: 35, imageKey: "hay_bale_3" },
  { id: "trough1", type: "sign", x: 12, y: 27, imageKey: "water_trough_1" },
  { id: "coop",  type: "structure", x: 4, y: 20, imageKey: "barn_2" },
  // Mill lane props (windmill showcase)
  { id: "mill_sign", type: "sign", x: 15, y: 27, imageKey: "wooden_signpost" },
  { id: "mill_lamp", type: "sign", x: 16, y: 28, imageKey: "street_light" },

  // ── Campsite clearing (forest camp showcase) ───────────────────────────────
  { id: "camp_tent",   type: "structure", x: 47, y: 44, imageKey: "structure_tent_1" },
  { id: "camp_sign",   type: "sign",      x: 49, y: 43, imageKey: "wooden_signpost" },
  { id: "camp_lamp",   type: "sign",      x: 45, y: 44, imageKey: "street_light" },
  { id: "camp_board",  type: "sign",      x: 46, y: 47, imageKey: "wooden_bulletin" },
  { id: "camp_tree1",  type: "tree",      x: 44, y: 42, imageKey: "tree_4", solid: true },
  { id: "camp_tree2",  type: "tree",      x: 52, y: 42, imageKey: "tree_3", solid: true },
  { id: "camp_tree3",  type: "tree",      x: 44, y: 48, imageKey: "tree_2", solid: true },
  { id: "camp_tree4",  type: "tree",      x: 53, y: 48, imageKey: "tree_1", solid: true },

  // ── Beach ──────────────────────────────────────────────────────────────────
  { id: "palm1",    type: "tree", x: 59, y: 47, imageKey: "palm" },
  { id: "palm2",    type: "tree", x: 66, y: 46, imageKey: "palm" },
  { id: "palm3",    type: "tree", x: 73, y: 48, imageKey: "palm" },
  { id: "palm4",    type: "tree", x: 57, y: 50, imageKey: "palm" },
  { id: "umbrella1", type: "sign", x: 62, y: 50, imageKey: "beach_umbrella" },
  { id: "umbrella2", type: "sign", x: 68, y: 51, imageKey: "beach_umbrella" },
  { id: "umbrella3", type: "sign", x: 74, y: 50, imageKey: "beach_umbrella" },
  { id: "chair1",  type: "sign", x: 63, y: 50, imageKey: "beach_chair_1" },
  { id: "chair2",  type: "sign", x: 64, y: 50, imageKey: "beach_chair_2" },
  { id: "chair3",  type: "sign", x: 69, y: 51, imageKey: "beach_chair_3" },
  { id: "chair4",  type: "sign", x: 70, y: 51, imageKey: "beach_chair_4" },

  // --- Backdrop houses (fill out village clusters — not enterable) ---
  { id: "bg_h1", type: "house", x: 27, y: 17, imageKey: "house_4_1" },
  { id: "bg_h2", type: "house", x: 45, y: 17, imageKey: "house_6_1" },
  { id: "bg_h3", type: "house", x: 27, y: 37, imageKey: "house_7_1" },
  { id: "bg_h4", type: "house", x: 45, y: 37, imageKey: "house_10_1" },
  { id: "bg_h5", type: "house", x: 48, y: 13, imageKey: "shop_bldg_2" },
  { id: "bg_h6", type: "house", x: 29, y: 13, imageKey: "blacksmith_bldg" },
  ];

  // Farm perimeter — autotiled corners and gate gaps on paths
  const farmGaps = new Set([
    "7,22",
    "12,21", "13,21",
    "16,26", "16,27", "16,28", "16,29", "16,30",
  ]);
  props.push(...fenceProps("farm", 7, 21, 16, 36, farmGaps));

  return props;
}

export const DOOR_POSITIONS = BUILDINGS.map((b) => ({
  x: b.doorX,
  y: b.doorY,
  buildingId: b.id,
}));

export const POND_SPOTS = [
  { x: 57, y: 22 },
  { x: 59, y: 25 },
  { x: 62, y: 28 },
  { x: 65, y: 32 },
  { x: 68, y: 36 },
  { x: 70, y: 39 },
  { x: 72, y: 41 },
  { x: 73, y: 24 },
];

export const BUILDING_BY_TILE = new Map<string, string>(
  DOOR_POSITIONS.map((d) => [`${d.x},${d.y}`, d.buildingId]),
);

export function tileAt(map: number[][], x: number, y: number): number {
  return map[y]?.[x] ?? TILE.CLIFF;
}
