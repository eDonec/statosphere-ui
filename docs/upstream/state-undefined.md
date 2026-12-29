# State cannot begin as `undefined`

Severity: medium, there is another way to write it. `statosphere` 0.4.0.

## Smallest code

```tsx
export function Picker() {
  let date = $state<string | undefined>(undefined);
  return <button type="button" onClick={() => (date = "2025-06-12")}>{date ?? "Pick a date"}</button>;
}
```

## Expected

It compiles. `let date = $state<string>()` would be as good. This is the usual first value of a selection in shadcn's examples, and the same type is accepted when the first value is a string.

## What happened

`SS1131 Client code reads undefined, whose type undefined cannot be written into the page as JSON.` A constant needs no writing into the page.

The same holds for an optional prop without a default, `{ selected }: { selected?: string }`: `undefined` could be written by leaving it out. Every controlled prop of the original components is of that kind.

## Blocks

Nothing: `null` stands in. The API differs from shadcn's where it says `undefined`.

Still in 0.8.1: `SS1131` for `undefined`.
