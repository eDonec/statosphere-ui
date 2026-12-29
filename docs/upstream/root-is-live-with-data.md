# The build stops when the root of a component is a live component with a captured value and markup around its children

Severity: medium. `statosphere` 0.4.0. An internal error, no diagnostic.

## Smallest code

```tsx
import type { Children } from "statosphere";

function Box({ children, name }: { children: Children; name: string }) {
  return (
    <form onChange={() => console.log(name)}>
      <p>Before</p>
      {children}
    </form>
  );
}

function Item(props: { onClick?: () => void }) {
  return <button type="button" {...props} />;
}

export default function Page() {
  return (
    <Box name="a">
      <Item onClick={() => console.log(1)} />
    </Box>
  );
}
```

## Expected

A page with both handlers.

## What happened

```
Rendering the page / of the route `/` failed: Cannot create property 'write' on string ' '
```

It works without `<p>Before</p>`, without the captured `name`, or with a `<div>` around `<Box>`. `npx statosphere explain Box` shows why: in the working form `Box` takes `$ctx, $load, $own, $data`, in the failing form `$own` is missing, so the string meant for it arrives as `$data`.

## Blocks

Nothing for good: a page can write a `<div>` around it. Any author can meet it.

Still in 0.7.0: `check` passes and `build` stops with the same message.
