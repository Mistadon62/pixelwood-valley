/**
 * 4-neighbor road mask → frame in Town/Roads/TILES_16X16.PNG (9×17 grid).
 * Uses dark asphalt only — never the light sidewalk band (col 1 / 7).
 */
export const ROAD_FRAME_BY_MASK: Record<number, { col: number; row: number }> = {
  /** isolated / stub */
  0: { col: 4, row: 4 },
  /** road north */
  1: { col: 4, row: 3 },
  /** road east */
  2: { col: 5, row: 4 },
  /** NE corner */
  3: { col: 5, row: 3 },
  /** road south */
  4: { col: 4, row: 5 },
  /** vertical straight */
  5: { col: 4, row: 4 },
  /** SE corner */
  6: { col: 5, row: 5 },
  /** T opens west */
  7: { col: 5, row: 4 },
  /** road west */
  8: { col: 3, row: 4 },
  /** T opens north */
  9: { col: 3, row: 3 },
  /** horizontal straight */
  10: { col: 4, row: 9 },
  /** T opens east */
  11: { col: 3, row: 5 },
  /** SW corner */
  12: { col: 3, row: 5 },
  /** T opens south */
  13: { col: 3, row: 4 },
  /** NW corner */
  14: { col: 3, row: 3 },
  /** four-way / fill */
  15: { col: 4, row: 4 },
};

/** N=1 E=2 S=4 W=8 */
export function roadNeighborMask(
  map: number[][],
  x: number,
  y: number,
  isRoad: (id: number) => boolean,
): number {
  let mask = 0;
  if (isRoad(map[y - 1]?.[x] ?? -1)) mask |= 1;
  if (isRoad(map[y]?.[x + 1] ?? -1)) mask |= 2;
  if (isRoad(map[y + 1]?.[x] ?? -1)) mask |= 4;
  if (isRoad(map[y]?.[x - 1] ?? -1)) mask |= 8;
  return mask;
}
