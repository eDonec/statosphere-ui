const digits = (value: number): number => (Math.abs(value) < 10 ? 2 : 1);

export const weight = (bytes: number): string => {
  if (bytes === 0) return "none";
  return Math.abs(bytes) < 10 ? `${bytes} B` : `${(bytes / 1000).toFixed(digits(bytes / 1000))} kB`;
};
export const time = (ms: number): string => `${ms.toFixed(digits(ms))} ms`;
