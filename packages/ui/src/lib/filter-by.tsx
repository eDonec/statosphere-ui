export type ItemFilter<Value> = (item: Value, query: string, itemToString: ((item: Value) => string) | undefined) => boolean;
export type CommandFilter = (value: string, search: string, keywords?: string[]) => number;

export type Sieve<Test> = CustomEvent<{ test: Test }>;

export function FilterItems({ id, filter, itemToString }: { id: string; filter: ItemFilter<unknown>; itemToString?: (item: unknown) => string }) {
  $effect(() => {
    const store = document.getElementById(id)!;
    const give = ({ detail }: Sieve<(item: unknown, query: string) => boolean>) => {
      detail.test = (item, query) => filter(item, query, itemToString);
    };
    store.addEventListener("filter", give as EventListener);
    store.dispatchEvent(new Event("sift"));
    return () => store.removeEventListener("filter", give as EventListener);
  });
  return <span hidden />;
}

export function FilterCommand({ filter }: { filter: CommandFilter }) {
  const mark = $ref<HTMLSpanElement>();
  $effect(() => {
    const root = mark.closest("[data-slot=command]")!;
    const give = ({ detail }: Sieve<CommandFilter>) => {
      detail.test = filter;
    };
    root.addEventListener("filter", give as EventListener);
    mark.append("");
    return () => root.removeEventListener("filter", give as EventListener);
  });
  return <span hidden ref={mark} />;
}
