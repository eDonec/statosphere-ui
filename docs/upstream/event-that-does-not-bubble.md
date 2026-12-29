# An event of your own that does not bubble never reaches its handler

Found with 0.9.0 (954cfc8e7), in `apps/www/src/blocks/dashboard-01/components/data-table.tsx`.

```tsx
export function Table() {
  let moves = $state(0);
  return (
    <section>
      <div use={sortable} onRowMove={() => (moves += 1)} />
      <output>{moves}</output>
    </section>
  );
}
```

`sortable` calls `root.dispatchEvent(new CustomEvent("rowmove"))` on the `<div>` it was given.

- Expected: the handler of the same element runs, as with `addEventListener` on it. `guide events` says so of a canvas and its `onMapMove`: "its events are handled on the same element".
- Happened: nothing, and no message. The script listens on the root of the component, and the event does not get there without `bubbles: true`.

Either listen on the element for an event the compiler does not know, or say in `guide events` that the event must bubble, and warn in `stato dev`.

It blocks nothing: the behaviour now sends `bubbles: true`.
