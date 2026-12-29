# A root without an element cannot give a handler to its parts

Severity: high. `statosphere` 0.6.0. Two refusals, `SS1001` and `SS1131`.

## Smallest code

```tsx
import type { Children } from "statosphere";

const Popup = $context<{ id: string; onOpenChange?: (open: boolean) => void }>();

function Dialog({ onOpenChange, children }: { onOpenChange?: (open: boolean) => void; children: Children }) {
  const id = $id();
  return <Popup.Provider value={{ id, onOpenChange }}>{children}</Popup.Provider>;
}

function Content({ children }: { children: Children }) {
  const { id, onOpenChange } = $use(Popup);
  return (
    <dialog id={id} onToggle={(event) => onOpenChange?.(event.newState === "open")}>
      {children}
    </dialog>
  );
}

export function Demo() {
  let open = $state(false);
  return (
    <main>
      <output>{open ? "open" : "closed"}</output>
      <Dialog onOpenChange={(next) => (open = next)}>
        <Content>Text</Content>
      </Dialog>
    </main>
  );
}
```

## Expected

It compiles. The handler belongs to `Demo`, and `Content` calls it, as if `Demo` had given it to `Content` itself. With no handler given, nothing is written and no script is sent.

## What happened

- `SS1001` on `Dialog`: a component that gets a handler must return one HTML element. The provider is all it returns. An element there would stand between the trigger and what is around it, and break a flex row or a group of buttons.
- `SS1131` on `Content`: it reads `onOpenChange` from a build context, and a function cannot be written into the page. So a provider that needs no element is only half of what is needed: a handler must also pass through a context.

## Blocks

`open`, `onOpenChange` and `onOpenChangeComplete` of every root that has no element of its own: dialog, alert dialog, sheet, drawer, popover, hover card, tooltip, dropdown menu and context menu.
