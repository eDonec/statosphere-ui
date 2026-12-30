export type Naming = HTMLSelectElement & { naming?: (value: unknown) => { key?: string; label?: string } };

export function NameValues({ id, toLabel, toKey }: { id: string; toLabel?: (value: unknown) => string; toKey?: (value: unknown) => string }) {
  $effect(() => {
    const store = document.getElementById(id) as Naming;
    store.naming = (value) => ({ key: toKey?.(value), label: toLabel?.(value) });
    return () => delete store.naming;
  });
  return <span hidden />;
}
