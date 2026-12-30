import type { CommandFilter, Sifted } from "./command";

export type ItemFilter<Value> = (item: Value, query: string, itemToString: ((item: Value) => string) | undefined) => boolean;

export type Sieved = HTMLElement & { sieve?: (item: unknown, query: string) => boolean };

export function FilterItems({ id, filter, itemToString }: { id: string; filter: ItemFilter<unknown>; itemToString?: (item: unknown) => string }) {
  $effect(() => {
    const store = document.getElementById(id) as Sieved;
    store.sieve = (item, query) => filter(item, query, itemToString);
    store.dispatchEvent(new Event("sift"));
    return () => delete store.sieve;
  });
  return <span hidden />;
}

export function FilterCommand({ filter }: { filter: CommandFilter }) {
  const mark = $ref<HTMLSpanElement>();
  $effect(() => {
    const root = mark.closest<Sifted>("[data-slot=command]")!;
    root.sieve = filter;
    mark.append("");
    return () => delete root.sieve;
  });
  return <span hidden ref={mark} />;
}
