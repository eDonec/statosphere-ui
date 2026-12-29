# A root without an element cannot take `open` from the page

Severity: high. `statosphere` 0.5.0.

A `Popover`, a `Dialog`, a `Select` renders no element of its own: it gives its parts an id and stands around them. The state is in the native popup. To follow `open` and to report `onOpenChange` it needs one small live component beside its children.

## Smallest code

```tsx
import type { Children } from "statosphere";

const Id = $context<string>();

function Opening({ id, open, onOpenChange }: { id: string; open: boolean; onOpenChange?: (open: boolean) => void }) {
  $effect(() => {
    const popup = document.getElementById(id)!;
    popup.togglePopover(open);
    const tell = () => onOpenChange?.(popup.matches(":popover-open"));
    popup.addEventListener("toggle", tell);
    return () => popup.removeEventListener("toggle", tell);
  });
  return <span hidden />;
}

function Pop({ open, onOpenChange, children }: { open: boolean; onOpenChange?: (open: boolean) => void; children: Children }) {
  const id = $id();
  return (
    <Id.Provider value={id}>
      {children}
      <Opening id={id} open={open} onOpenChange={onOpenChange} />
    </Id.Provider>
  );
}

function PopTrigger({ children }: { children: Children }) {
  const id = $use(Id);
  return <button type="button" popovertarget={id}>{children}</button>;
}

function PopContent({ children }: { children: Children }) {
  const id = $use(Id);
  return <div popover id={id}>{children}</div>;
}

export function Demo() {
  let open = $state(false);
  return (
    <div>
      <button type="button" onClick={() => (open = !open)}>Outside</button>
      <Pop open={open} onOpenChange={(next) => (open = next)}>
        <PopTrigger>Open</PopTrigger>
        <PopContent>Text</PopContent>
      </Pop>
    </div>
  );
}
```

## Expected

It compiles. `Pop` has no state, no effect and no handler on an element. It passes `open` and `onOpenChange` on to `Opening`, and `Opening` has the element to attach to. The instance that needs a root is `Opening`, not `Pop`.

Two things that go with it:

- `{(open !== undefined || onOpenChange) && <Opening … />}` is decided for each use in the build: whether a prop is given is fixed, only its value follows state. Without that every popup ships the script of `Opening`, and a dialog that nobody controls has none today.
- `open?: boolean` arrives as `undefined` where it is not given (`state-undefined.md`).

## What happened

```text
SS1001  src/components/pop.tsx:19:5
  `Pop` is a live component and must return one HTML element.
  The root element is where the instance lives: the compiler writes its id there and the script attaches to it. The prop `onOpenChange` is a handler, because `<Pop onOpenChange={…}>` in src/components/pop.tsx:41:7 passes it.
  Fix:  Wrap what it returns in one element, for example `<div>…</div>`.
```

An element around the root is not an answer: a trigger stands in a flex row, a list or a table, and `Select`, `DropdownMenu` and the rest have none in shadcn.

## Blocks

`open`, `onOpenChange` and `onOpenChangeComplete` on `AlertDialog`, `Dialog`, `Sheet`, `Drawer`, `Popover`, `Tooltip` and `HoverCard`, `snapPoint` and `onSnapPointChange` on `Drawer`, and `value`, `onValueChange`, `open` on `Select` as soon as a page gives them state or a handler. The examples `drawer-demo`, `drawer-dialog` and `drawer-rtl`. 85 cases of Base UI in the ledger.

The code for the seven popups is in place since 0.9.0: `packages/ui/src/lib/opening.tsx`.

Still in 0.7.0: `SS1001` for `Pop`: it "must return one HTML element".
