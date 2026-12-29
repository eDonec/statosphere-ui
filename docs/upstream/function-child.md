# A function between the tags of a component arrives as its own source text

Severity: high. `statosphere` 0.4.0 to 0.7.0. Wrong output without an error.

## Smallest code

```tsx
function Value({ children }: { children?: (value: number) => string }) {
  return <p>{children ? children(5) : "5"}</p>;
}

export default () => (
  <main>
    <Value children={(value) => `${value} of 10`} />
    <Value>{(value) => `${value} of 10`}</Value>
  </main>
);
```

## Expected

Both are the same, as the types say: `check` accepts them. Both show `5 of 10`.

## What happened

The first works. In the second `children` is an object, `{ "html": "(value) =&gt; `${value} of 10`" }`, so the build stops with `children is not a function`. A component that shows its `children` without calling them prints the source of the function on the page.

## Blocks

`<ProgressValue>{(text, value) => …}</ProgressValue>` (`progress-rtl`), `<SelectValue>{(value) => …}</SelectValue>`, the lists of combobox and command, slider values.

Still in 0.7.0: `check` passes and `build` stops with `children is not a function`.
