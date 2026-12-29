# `style` that follows state cannot be `undefined`

Severity: low. `statosphere` 0.4.0. Refuses code that is right.

## Smallest code

```tsx
export function Day() {
  let on = $state(false);
  const css = $derived(on ? "color: red" : undefined);
  return <button type="button" style={css} onClick={() => (on = !on)}>1</button>;
}
```

## Expected

Without a value the element has no `style` attribute, as `class`, `title` and `data-*` do.

## What happened

`SS1900 A style binding that is not a string or an object literal of plain entries is not supported.` With `""` in place of `undefined` it compiles, and every element carries `style=""`: 252 bytes for the days of one month, and again after each update.

## Blocks

Nothing. The days of `Calendar` carry an empty `style`.

Still in 0.7.0: `SS1900` for the `style` binding.
