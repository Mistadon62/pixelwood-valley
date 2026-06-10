/**
 * Fence16x16.png layout (6×4, 0-indexed frames):
 *   row 0 — north edge (horizontal, posts on top)
 *   row 1 — vertical sides + junctions
 *   row 2 — alternate horizontals
 *   row 3 — south edge (horizontal, cross-beam toward camera)
 */
export const FENCE = {
  N_LEFT: 0,
  N_MID: 3,
  N_RIGHT: 5,
  W_TOP: 6,
  W_MID: 7,
  W_BOTTOM: 12,
  E_TOP: 11,
  E_MID: 8,
  E_BOTTOM: 17,
  S_LEFT: 18,
  S_MID: 21,
  S_RIGHT: 23,
} as const;

export type FenceSegment = { x: number; y: number; frame: number };

/** Closed rectangular fence with gate gaps at optional coordinates. */
export function buildRectFence(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  gaps: Set<string> = new Set(),
): FenceSegment[] {
  const segs: FenceSegment[] = [];
  const xl = Math.min(x0, x1);
  const xr = Math.max(x0, x1);
  const yt = Math.min(y0, y1);
  const yb = Math.max(y0, y1);

  for (let x = xl; x <= xr; x++) {
    if (gaps.has(`${x},${yt}`)) continue;
    segs.push({
      x,
      y: yt,
      frame: x === xl ? FENCE.N_LEFT : x === xr ? FENCE.N_RIGHT : FENCE.N_MID,
    });
  }
  for (let x = xl; x <= xr; x++) {
    if (gaps.has(`${x},${yb}`)) continue;
    segs.push({
      x,
      y: yb,
      frame: x === xl ? FENCE.S_LEFT : x === xr ? FENCE.S_RIGHT : FENCE.S_MID,
    });
  }
  for (let y = yt + 1; y < yb; y++) {
    if (gaps.has(`${xl},${y}`)) continue;
    segs.push({
      x: xl,
      y,
      frame: y === yt + 1 ? FENCE.W_TOP : y === yb - 1 ? FENCE.W_BOTTOM : FENCE.W_MID,
    });
  }
  for (let y = yt + 1; y < yb; y++) {
    if (gaps.has(`${xr},${y}`)) continue;
    segs.push({
      x: xr,
      y,
      frame: y === yt + 1 ? FENCE.E_TOP : y === yb - 1 ? FENCE.E_BOTTOM : FENCE.E_MID,
    });
  }
  return segs;
}
