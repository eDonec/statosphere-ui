import type { Children } from "statosphere";

declare global {
  namespace JSX {
    interface HandlerEvents {
      onListCome: Event;
    }
  }
}

export const inNewRow = (id: string): boolean => id.includes("-r0_");

export function Late({ children }: { children?: Children }) {
  let come = $state(false);
  return (
    <div class="contents" data-late={come ? undefined : ""} onListCome={() => (come = true)}>
      {come ? <div class="contents">{children}</div> : null}
    </div>
  );
}
