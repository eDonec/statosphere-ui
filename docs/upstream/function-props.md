# Client code cannot call a function that a component is given

Severity: high. `statosphere` 0.4.0.

## Smallest code

```tsx
function Days({ disabled }: { disabled?: (day: number) => boolean }) {
  let first = $state(1);
  return (
    <div>
      <button type="button" onClick={() => (first += 1)}>Next</button>
      <button type="button" disabled={disabled?.(first) ?? false}>{first}</button>
    </div>
  );
}

export function Page() {
  return <Days disabled={(day) => day > 3} />;
}
```

## Expected

It compiles as an `onPick` handler does: the function is written in place or named, it runs in the module that wrote it, and the child calls it and gets its result. The build can call it too, which a handler does not allow. What the function captures follows the rules of a handler.

## What happened

`SS1131 Client code reads disabled, whose type ((day: number) => boolean) | undefined cannot be written into the page as JSON.` The guide says to import the function in the child instead. A component of a library cannot: its author does not know the function.

## Blocks

`setApi` of the carousel, too: client code can call a function prop only if its name starts with `on`. The carousel has `onApi` until then. `components={{ DayButton }}` of the calendar is no longer blocked: a component passed as a prop of its own, `dayButton={PricedDay}`, works in 0.9.0. Inside an object it is `SS1900`.

Options that are functions in the originals: `disabled`, `hidden`, `modifiers`, `formatters` and `labels` of the calendar, `filter` and `itemToStringLabel` of combobox and select, `filter` of the command menu, `sortFn`, `filterFn` and `cell` of a data table, `format` of a chart axis. Until then the calendar takes data for these: `{ before: "2025-01-01" }`, `{ dayOfWeek: [0, 6] }`, options of `Intl`.

Still in 0.9.0 (`release/0.9.0`, 954cfc8e7): `SS1131` for `disabled`, with the type `((day: number) => boolean) | undefined`.

Still in 0.8.3 for the `filter` of `Command`, called in a handler, whether it is optional, required or has a default: "Client code reads `filter`, whose type `Filter` cannot be written into the page as JSON." Where it is optional, the fix it names, a value in every case, does not help.

Built in 0.10.0, seen in the local build 421ee48fd: `filter`, `sideOffset`, `alignOffset`, `initialFocus`, `finalFocus` and `getAriaValueText` take a function of the page. A function that changes state needs a name for an event, so the carousel keeps `onApi`.
