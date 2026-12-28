export function record(name: string, ...args: unknown[]): void {
  const scope = globalThis as { calls?: Record<string, unknown[][]> };
  scope.calls ??= {};
  (scope.calls[name] ??= []).push(args);
}
