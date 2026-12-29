# A style name in camel case is accepted and does nothing

Severity: medium. `statosphere` 0.5.0.

## Smallest code

```tsx
export function Swatch() {
  let colour = $state("red");
  return <button type="button" style={{ backgroundColor: colour }} onClick={() => (colour = "blue")}>Turn</button>;
}
```

## Expected

A diagnostic that names `background-color`, or the same result as in React. Anyone who comes from React writes this.

## What happened

It compiles without a word. The script holds `style.setProperty("backgroundColor", …)`, which the browser ignores, so the button has no colour.

## Blocks

Nothing: `"background-color"` works. It cost a wrong picture to find.

Still in 0.7.0: it compiles without a word and the page holds `style="backgroundColor:red"`.
