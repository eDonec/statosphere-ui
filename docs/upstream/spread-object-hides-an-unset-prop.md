# An object spread into a component hides that a prop is not given

Severity: low, since there is another way to write it. `statosphere` 0.9.0 (`defbe3472`), refused with `SS1900`.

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

## In this library

Nothing waits for it. The attributes of the popups stand in the JSX one by one, which reads as well.
