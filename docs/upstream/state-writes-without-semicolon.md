# Two writes of state after each other, without semicolons, become a call

Severity: high. `statosphere` 0.4.0. The build passes and the handler throws in the browser.

## Smallest code

```tsx
function Pair() {
  let a = $state(1)
  let b = $state(1)
  const both = () => {
    a = 2
    b = 2
  }
  return (
    <p>
      <button type="button" onClick={both}>Go</button>
      <output>{a} {b}</output>
    </p>
  )
}
```

## Expected

Both numbers become 2, as with `a = 2;`. The source is valid: JavaScript ends the statement at the line break.

## What happened

Each write is put in parentheses in place, so the line break no longer ends a statement:

```js
r=()=>{(e|=1,o=2)(e|=2,c=2)}
```

The first write happens, then the page throws `(e , o) is not a function` and shows nothing new. `stato check` and `stato build` are silent. With semicolons the output is right.

## Blocks

The scenes of `apps/www/src/blocks/preview-02/cards/kitchen-island.tsx`, where only the brightness follows. The blocks keep shadcn's style, without semicolons, and so will many sites that install them.
