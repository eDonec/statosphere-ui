export type Speed = "slowed" | "full";
export type Turn = "first" | "later";
export type Verdict = "faster" | "slower" | "tie";

export interface Side {
  median: number;
  p95: number;
  samples: number;
}

export interface Result {
  ours: Side;
  theirs: Side;
  difference: { median: number; low: number; high: number };
  verdict: Verdict;
}

export interface Interaction {
  id: string;
  action: string;
  input: string;
  from: string;
  note?: string;
  results: Record<Speed, Record<Turn, Result>>;
}

export interface Measured {
  example: string;
  interactions: Interaction[];
}

export interface Unmeasured {
  none: string;
}

export interface Conditions {
  machine: { processor: string; cores: number; threads: number; memory: string; system: string };
  browser: { name: string; version: string; mode: string; graphics: string };
  viewport: { width: number; height: number };
  versions: Record<string, string>;
  shadcn: { cli: string; registry: string; commit: string };
  slowdown: number;
  samples: number;
  confidence: number;
  load: { start: number; end: number; highest: number; repeated: number };
}

export interface Report {
  shape: 1;
  date: string;
  conditions: Conditions;
  components: Record<string, Measured | Unmeasured>;
}
