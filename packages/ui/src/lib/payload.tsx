import type { Children } from "statosphere";

export type PayloadFunction<Payload> = (given: { payload: Payload | undefined }) => JSX.Element;
export type PayloadChildren<Payload> = Children | PayloadFunction<Payload>;

export const written = (payload: unknown): string | undefined => (payload === undefined ? undefined : JSON.stringify(payload));

const triggers = (id: string): string => ["commandfor", "popovertarget", "aria-controls", "data-popup"].map((name) => `[${name}="${id}"]:is([data-popup-open],[aria-expanded=true])`).join();

export function Payload({ id, children }: { id: string; children: PayloadFunction<any> }) {
  let payload = $state<any>(undefined);
  $effect(() => {
    const read = () => {
      const trigger = document.querySelector<HTMLElement>(triggers(id));
      if (!trigger) return;
      const { payload: given } = trigger.dataset;
      payload = given === undefined ? undefined : JSON.parse(given);
    };
    const changes = new MutationObserver(read);
    changes.observe(document, { subtree: true, attributeFilter: ["data-popup-open", "aria-expanded", "data-payload"] });
    read();
    return () => changes.disconnect();
  });
  return <div class="contents">{children({ payload })}</div>;
}
