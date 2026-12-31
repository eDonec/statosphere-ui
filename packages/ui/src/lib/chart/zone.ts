export type Zone = readonly [from: number, wide: number, innerShare: number, innerPx: number, outerShare: number, outerPx: number];

export interface Spot {
  pie: number;
  row: number;
  turn: number;
  far: string;
  zone: Zone;
  dots: (string | null)[];
}

export const angleOf = (x: number, y: number): number => (Math.atan2(-y, x) * 180) / Math.PI;

export const zoneAt = (zones: readonly Zone[], x: number, y: number, half: number): number => {
  const far = Math.hypot(x, y);
  return zones.findIndex(([from, wide, innerShare, innerPx, outerShare, outerPx]) => far >= innerShare * half + innerPx && far <= outerShare * half + outerPx && (((angleOf(x, y) - from) % 360) + 360) % 360 <= wide);
};
