export const DEFAULT_TEXT = "Summarize the uploaded receipt.";

export const DEFAULT_REASONING = "I need to inspect the available context before answering.";

export const DEFAULT_STREAM_DELAY_MS = 50;

export function wait(delayMs: number, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) return Promise.resolve();

  return new Promise((resolve) => {
    const finish = () => {
      clearTimeout(timer);
      signal?.removeEventListener("abort", finish);
      resolve();
    };
    const timer = setTimeout(finish, delayMs);
    signal?.addEventListener("abort", finish, { once: true });
  });
}

export function cloneValue<T>(value: T): T {
  return structuredClone(value);
}

export function splitTextDeltas(text: string): string[] {
  return text.match(/\S+\s*/g) ?? [text];
}

export function compact<T extends object>(value: T): T {
  return Object.fromEntries(Object.entries(value).filter(([, field]) => field !== undefined)) as T;
}

export function warn(message: string): void {
  console.warn(`[helpers] ${message}`);
}
