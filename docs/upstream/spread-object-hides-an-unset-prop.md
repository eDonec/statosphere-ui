# An object spread into a component hides that a prop is not given

Severity: high. `Button` cannot take `render` because of the second form below, and there is no other way to write it. `statosphere` 0.9.0 (`defbe3472`), refused with `SS1900`.

## Smallest code

```tsx src/pages/index.tsx
import type { Children } from "statosphere";

type Attributes = Omit<JSX.IntrinsicElements["div"], "children"> & { children?: Children };
type Render = (props: Attributes) => JSX.Element;

function Part({ render, attributes }: { render: Render; attributes: Attributes }) {
  return <>{render(attributes)}</>;
}

function Box({ render, children, ...props }: Attributes & { render?: Render }) {
  return render ? <Part render={render} attributes={props} /> : <div {...props}>{children}</div>;
}

const own = { role: "dialog", tabindex: -1 } as const;

export default () => (
  <Box {...own} onKeyDown={() => console.log("key")}>
    Text
  </Box>
);
```

## Expected

It compiles, as `<Box role="dialog" tabindex={-1} onKeyDown={…}>` does. The type of `own` has no `render`, so this use passes none, and the branch that copies `props` is not reached.

## What happened

`SS1900`: "A use of `props` other than `props.name` and `{...props}` in a component with a live prop or a handler". The message names neither the spread nor `render`, so nothing says that `{...own}` is the cause.

## The rest of the props, beside a prop that follows state

This is how every component that wraps another is written, such as `CarouselNext` around `Button`. It takes `Part` and `Box` from above:

```tsx src/pages/wrapped.tsx
function Next({ busy, ...props }: Attributes & { busy: boolean }) {
  return <Box data-slot="next" {...props} aria-disabled={busy} />;
}

function Page() {
  let busy = $state(false);
  return (
    <main>
      <button type="button" onClick={() => (busy = !busy)}>Work</button>
      <Next busy={busy}>Next</Next>
    </main>
  );
}

export default () => <Page />;
```

The same `SS1900`. With `{children}` in place of `{...props}` it builds, and so does `<Box aria-disabled={busy}>` written in `Page`. `render={undefined}` after the spread changes nothing.

## What waits

- Every page that wraps a part with `render` and gives it a handler or state of its own. `Badge` and `DropdownMenuItem` are refused today:

  ```tsx
  function Mine(props: JSX.IntrinsicElements["span"]) {
    return <Badge {...props} onKeyDown={() => console.log("key")} />;
  }
  ```

- The branch `render-parts`. It gives `render` to the contents of the popups, to `DialogContent`, `TabsList` and others. Wrapped like this they build now, and with `render` they are refused, so the branch does not go in before this is mended.
- `render` and `nativeButton` of `Button`, and `render` of `Input`. The code is done and stands in `docs/held/button-render` of that branch. With it `CarouselNext`, `CarouselPrevious` and `InputGroupInput` are refused.
