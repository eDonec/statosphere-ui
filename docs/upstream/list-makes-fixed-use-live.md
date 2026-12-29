# A list that follows state in one use makes every fixed use ship a script

Severity: medium, script for nothing. `statosphere` 0.4.0 to 0.7.0.

## Smallest code

```tsx
export function List({ items }: { items: string[] }) {
  return <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>;
}

export function Text({ items }: { items: string[] }) {
  return <p>{`${items.length}`}</p>;
}

export function Demo() {
  let items = $state<string[]>([]);
  return (
    <div>
      <button type="button" onClick={() => (items = [...items, "b"])}>Add</button>
      <List items={items} />
      <Text items={items} />
    </div>
  );
}
```

`Demo` is on one page. Another page holds `<List items={["a"]} /><Text items={["a"]} />`.

## Expected

The other page is static: nothing on it can change.

## What happened

`Text` is static there. `List` gets `data-c`, its items as JSON in `data-p`, a `<template>`, and 1.6 kB of compressed script, because `Demo` elsewhere on the site passes it state. The same is true with a `$derived` list.

## Blocks

Nothing breaks. `FieldError` with fixed errors ships a script on every page, and so will any component that shows a list it is given.

Still in 0.7.0: the fixed `List` still has `data-c`, `data-p` and a `<template>`. `Text` is static.
