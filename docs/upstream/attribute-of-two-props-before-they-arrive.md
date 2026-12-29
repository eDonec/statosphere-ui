# An attribute of two props that follow state is written before one of them has arrived

Severity: high. `statosphere` 0.6.0. No warning: the attribute is right in the HTML and wrong as soon as the script runs.

## Smallest code

```tsx
function Box({ theme, look }: { theme: string; look: string }) {
  let items = $state<{ id: number; parts: { id: number }[] }[]>([]);
  return (
    <div data-both={JSON.stringify({ theme, look })}>
      <button type="button" onClick={() => (items = [...items, { id: items.length, parts: [{ id: 1 }] }])}>
        Add
      </button>
      {items.map((item) => (
        <p key={item.id}>
          {item.parts.map((part) => (
            <b key={part.id} title={look}>
              {part.id}
            </b>
          ))}
        </p>
      ))}
    </div>
  );
}

export function Page() {
  let theme = $state("dark");
  let look = $state("wide");
  return (
    <main onDblClick={() => ((theme = "light"), (look = "slim"))}>
      <Box theme={theme} look={look} />
    </main>
  );
}
```

## Expected

`data-both` keeps `{"theme":"dark","look":"wide"}` until the state changes.

## What happened

It becomes `{"theme":{},"look":"wide"}`. `npx statosphere explain Box` shows why:

- `theme` has no value of its own at the start: `let theme = $root;`, until the parent hands it over.
- `look` is written into the page, because the rows read it.
- A list in a row makes the script fill the list once at the start (`$dirty |= 5; $flush();`), which marks `items` and `look` as changed. The attribute reads `look` too, so it is written again, with the root element in the place of `theme`.

It takes a list in the rows of a list held in state, that reads one prop, and an attribute outside of the rows that reads that prop and another one.

## Blocks

Nothing now. `Toaster` of Sonner read `toastOptions` in its rows and in `data-sonner`, and lost its `theme`. Its rows read only their item now, which is less code as well.

Still in 0.7.0: `data-both` becomes `{"theme":{},"look":"wide"}`, as before.
