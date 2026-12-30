export type CommandFilter = (value: string, search: string, keywords?: string[]) => number;
export type Sifted = HTMLElement & { sieve?: CommandFilter };
export type CommandChange = CustomEvent<{ value: string; event: Event | undefined }>;

declare global {
  namespace JSX {
    interface HandlerEvents {
      onCommandChange: CommandChange;
      onCommandSelect: CommandChange;
    }
  }
}

const gap = /[\\/_+.#"@[({&]/g;
const space = /[\s-]/g;
const fold = (text: string): string => text.toLowerCase().replace(space, " ");
const count = (text: string, sign: RegExp): number => text.match(sign)?.length ?? 0;

export function score(text: string, search: string): number {
  const lower = fold(text);
  const wanted = fold(search);
  const known = new Map<number, number>();
  const rate = (at: number, from: number): number => {
    if (from === wanted.length) return at === text.length ? 1 : 0.99;
    const key = at * (wanted.length + 1) + from;
    let best = known.get(key);
    if (best !== undefined) return best;
    best = 0;
    const next = wanted[from + 1];
    for (let index = lower.indexOf(wanted[from]!, at); index >= 0; index = lower.indexOf(wanted[from]!, index + 1)) {
      let rank = rate(index + 1, from + 1);
      const before = text.charAt(index - 1);
      if (rank > best) {
        if (index !== at) {
          const passed = text.slice(at, index - 1);
          const [factor, skipped] = count(before, gap) ? [0.8, count(passed, gap)] : count(before, space) ? [0.9, count(passed, space)] : [0.17, index - at];
          rank *= factor * (at > 0 ? 0.999 ** skipped : 1);
        }
        if (text[index] !== search[from]) rank *= 0.9999;
      }
      if (next && ((rank < 0.1 && lower[index - 1] === next) || (next === wanted[from] && lower[index - 1] !== next)))
        rank = Math.max(rank, rate(index + 1, from + 2) * 0.1);
      best = Math.max(best, rank);
    }
    known.set(key, best);
    return best;
  };
  return rate(0, 0);
}
