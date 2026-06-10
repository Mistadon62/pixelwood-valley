import {
  MAP_COLS,
  MAP_ROWS,
  PLAYER_FRAME_H,
  PLAYER_FRAME_W,
  RENDER_TILE,
  TILE_PX,
} from "./constants";
import type { ResolvedPixelwoodAssets } from "./loadAssets";
import {
  ANIMALS,
  BUILDINGS,
  DOOR_POSITIONS,
  NPCS,
  OUTDOOR_MAP,
  POND_SPOTS,
  PROPS,
  SPAWN,
} from "./mapData";
import { SOLID_TILES, TILE_FRAMES } from "./tileFrames";
import { INTERIOR_LAYOUTS, INTERIOR_TILE_FRAMES } from "./interiorLayouts";
import { AUDIO_ZONES } from "./zones";

export function buildPixelwoodGameConfig(assets: ResolvedPixelwoodAssets) {
  const { phaserInline: _inline, ...urls } = assets;
  return {
    map: OUTDOOR_MAP,
    mapCols: MAP_COLS,
    mapRows: MAP_ROWS,
    tileFrames: TILE_FRAMES,
    solidTiles: [...SOLID_TILES],
    spawn: SPAWN,
    buildings: BUILDINGS,
    npcs: NPCS,
    animals: ANIMALS,
    props: PROPS,
    doorPositions: DOOR_POSITIONS,
    pondSpots: POND_SPOTS,
    audioZones: AUDIO_ZONES,
    interiors: INTERIOR_LAYOUTS,
    interiorTileFrames: INTERIOR_TILE_FRAMES,
    assets: urls,
    tileSize: TILE_PX,
    tileScale: RENDER_TILE / TILE_PX,
    playerFrameW: PLAYER_FRAME_W,
    playerFrameH: PLAYER_FRAME_H,
  };
}

export type PixelwoodGameConfig = ReturnType<typeof buildPixelwoodGameConfig>;
