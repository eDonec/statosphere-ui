# The result of a called function needs an element around it

Open, for a version after 0.11.0. It is an open point of SPEC 28.1.

Severity: low. StatoSphere, early build of 0.11.0.

## Smallest code

```tsx
const Held = $context<{ picked: readonly string[] }>();

function Drawn({ children }: { children: (picked: readonly string[]) => JSX.Element }) {
  const { picked } = $use(Held);
  return <>{children(picked)}</>;
}
```

`Held` gets its value from `let picked = $state(value)`. One page of the site gives `value` from a row that is added in the browser, another page has `Drawn` with a fixed value.

## Expected

The fixed page builds. Only the build calls the function (SPEC 8.12), so nothing moves and no script needs a root.

## What happened

`SS1001`, "`Drawn` is a live component and must return one HTML element", also for the page with the fixed value.

## What we do until then

`<span class="contents">{children(picked)}</span>`. The chips of a Combobox are therefore not direct children of `[data-slot=combobox-chips]`, as they are in shadcn. A selector such as `[data-slot=combobox-chips] > [data-slot=combobox-chip]` does not match.
