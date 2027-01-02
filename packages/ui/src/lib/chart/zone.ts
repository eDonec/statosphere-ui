export type Zone = readonly [from: number, wide: number, innerShare: number, innerPx: number, outerShare: number, outerPx: number];

export const angleOf = (x: number, y: number): number => (Math.atan2(-y, x) * 180) / Math.PI;

export const zoneAt = (places: readonly { zone?: Zone }[], x: number, y: number, half: number): number => {
  const far = Math.hypot(x, y);
  return places.findIndex(({ zone: [from, wide, innerShare, innerPx, outerShare, outerPx] = [0, -1, 0, 0, 0, 0] }) => far > innerShare * half + innerPx && far <= outerShare * half + outerPx && (((angleOf(x, y) - from) % 360) + 360) % 360 <= wide);
};
