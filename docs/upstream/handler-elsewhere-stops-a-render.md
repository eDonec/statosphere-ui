# A handler at one use of a trigger stops every use whose `render` writes several elements

StatoSphere 0.9.0 (`defbe3472`). Severity: high for a component library. `<DropdownMenuTrigger onClick={…}>` on one page breaks the build of another page that holds `<DropdownMenuTrigger render={<SidebarMenuButton tooltip="…" />}>`. The second is in many sidebars, and the same happens with `CollapsibleTrigger`.

## Smallest code

`src/trigger.tsx`:

```tsx
import type { Children } from "statosphere";

type Props = Omit<JSX.IntrinsicElements["button"], "children"> & { render?: JSX.Element; children?: Children };

const Id = $context<string>("a");
const Slot = $context<{ children?: Children } | null>(null);

function Part({ render, children, ...props }: Props) {
  return render ? (
    <Offered render={render}>{children}</Offered>
  ) : (
    <button type="button" aria-haspopup="menu" {...props}>{children}</button>
  );
}

function Offered({ render, children }: { render: JSX.Element; children?: Children }) {
  return (
    <Slot.Provider value={{ children }}>
      {render}
    </Slot.Provider>
  );
}

export function Trigger({ render, ...props }: Props) {
  const id = $use(Id);
  return <Part data-slot="trigger" id={id} render={render} {...props} />;
}

export function WithTip() {
  const slot = $use(Slot);
  return (
    <>
      <button type="button">{slot?.children}</button>
      <span popover="manual">About Team</span>
    </>
  );
}
```

`src/pages/index.tsx`:

```tsx
import { Trigger, WithTip } from "../trigger";
export default function Page() {
  return (
    <main>
      <Trigger onClick={() => console.log("open")}>Menu</Trigger>
      <Trigger render={<WithTip />}>Team</Trigger>
    </main>
  );
}
```

## Expected

Both build. The use with `render` gets no handler and no state, so nothing in it has to be live, and it is static HTML. Without the first `<Trigger>` it is.

## What happened

```
`Trigger` is a live component and returns `<Part>`, which gives something other than one HTML element. The element is where the instance lives, so write one around it.
```

It names neither the use that is refused nor the handler that makes `Trigger` live. With `<Slot.Provider value={{ children }}>{render}</Slot.Provider>` written in `Part` itself, in place of `Offered`, it builds: the choice by `render` is seen one component deep and not two. `Part` in `packages/ui/src/lib/slot.tsx` needs `Offered`, because it takes a function too.

## What waits

Five tests of `shared.test.ts`, in `waiting.json`. In `packages/ui/test/site/src/cases/shared.tsx` these lost their handler, since no page of the site builds with it. Put back:

- `CollapsibleTrigger` in `Toggles`: `onClick={(event) => own(event)}`
- `DropdownMenuTrigger` in `Openers`, which opens on the press: `onPointerDown={(event) => own(event)}`
- `DropdownMenuTrigger` in `Openers` and `MenubarTrigger` in `Keys`: `onKeyDown={(event) => own(event)}`
