import { MAP_COLS, MAP_ROWS } from "@/lib/pixelwood/constants";

export type AudioZone = {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  priority: number;
};

export const AUDIO_ZONES: AudioZone[] = [
  { id: "winter", x1: 0, y1: 0, x2: 22, y2: 18, priority: 3 },
  { id: "farm", x1: 0, y1: 16, x2: 28, y2: 42, priority: 2 },
  { id: "village", x1: 28, y1: 16, x2: 52, y2: 44, priority: 4 },
  { id: "market", x1: 32, y1: 10, x2: 52, y2: 20, priority: 5 },
  { id: "pond", x1: 50, y1: 20, x2: 78, y2: 44, priority: 3 },
  { id: "beach", x1: 54, y1: 44, x2: MAP_COLS - 1, y2: MAP_ROWS - 1, priority: 2 },
  { id: "cave", x1: 0, y1: 42, x2: 22, y2: MAP_ROWS - 1, priority: 3 },
  { id: "meadow", x1: 42, y1: 38, x2: 60, y2: 52, priority: 1 },
  { id: "center", x1: 0, y1: 0, x2: MAP_COLS - 1, y2: MAP_ROWS - 1, priority: 0 },
];

export function zoneIdAt(x: number, y: number): string {
  let best: AudioZone | null = null;
  for (const z of AUDIO_ZONES) {
    if (x >= z.x1 && x <= z.x2 && y >= z.y1 && y <= z.y2 && (!best || z.priority > best.priority)) {
      best = z;
    }
  }
  return best?.id ?? "center";
}

export function interiorZoneId(buildingId: string): string {
  return `interior:${buildingId}`;
}
