# Two assignments to state on two lines become a call when the source has no semicolons

Severity: critical. `statosphere` 0.4.0. The build and `check` say nothing, and the page breaks.

## Smallest code

```tsx
export function Two() {
  let a = $state(0)
  let b = $state(0)
  function next() {
    a = a + 1
    b = a
  }
  return <button type="button" onClick={next}>{a} {b}</button>
}
```

## Expected

A click writes `1 1`. The code is valid, and shadcn's registry, its docs and `create-stato-site` users with a formatter set to `semi: false` write in this style.

## What happened

`npx statosphere explain Two` shows the client code:

```js
  function next() {
    ($dirty |= 1, a = a + 1)
    ($dirty |= 2, b = a)
  }
```

Each assignment is put in parentheses and the line end is copied as it stands. A line that starts with `(` continues the one before, so the second is an argument list: a `TypeError` that says the first is not a function. The same happens in effects, `$client` and functions inside them.

An assignment that stands as a statement of its own needs a `;` after its closing parenthesis, or no parentheses.

## Blocks

Every component in a site without semicolons that sets two states in a row. Found in `skills/statosphere-ui/assets/showcase/color-pair.tsx`, whose effect sets `ratio` and then `hex`. All code samples of the docs are written this way.
