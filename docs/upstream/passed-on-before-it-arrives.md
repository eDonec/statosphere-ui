# A part between two others passes a prop on before it has received it

Open in the local build 612ddb422, closed in the local build 36ea952ce. Delete this report with the version that brings it.

Severity: high. It blocks `Pie` with `activeIndex` (`chart-pie-interactive`).

## Smallest code

```tsx src/parts/list.tsx
const Rows = $context<{ rows: readonly string[] }>();

export function Frame({ rows, active }: { rows: readonly string[]; active?: number }) {
  return (
    <Rows.Provider value={{ rows }}>
      <Own active={active} />
    </Rows.Provider>
  );
}

function Own({ active }: { active?: number }) {
  const { rows } = $use(Rows);
  return (
    <Rows.Provider value={{ rows: rows.slice(0, 2) }}>
      <List active={active} />
    </Rows.Provider>
  );
}

function List({ active }: { active?: number }) {
  const { rows } = $use(Rows);
  return <p>{active === undefined ? "none" : `${active} of ${rows.length}`}</p>;
}
```

```tsx src/pages/index.tsx
import { Frame } from "../parts/list";

export default function Page() {
  let picked = $state(1);
  return (
    <main>
      <button type="button" onClick={() => (picked = 0)}>First</button>
      <Frame rows={["a", "b"]} active={picked} />
    </main>
  );
}
```

```tsx src/pages/live.tsx
import { Frame } from "../parts/list";

export default function Page() {
  let rows = $state(["a", "b"]);
  return (
    <main>
      <button type="button" onClick={() => (rows = ["c"])}>Change</button>
      <Frame rows={rows} />
    </main>
  );
}
```

## Expected

`/` shows "1 of 2", as its HTML does, until the button is pressed.

## What happened

After the page has loaded, and before any press, it shows "none". The press then gives the right "0 of 2".

The script of `Own` runs its update once at the start, because the context may have changed, and sends all its props to `List`. It has no value for `active`: the page sends one only after a change, and the `data-p` of `Own` is `[null]` and does not hold it. So `List` gets `undefined` in place of the 1 that stands in its own `data-p`.

The page `live.tsx` is needed. Without it the context is fixed, and `Own` has no script.

## What it blocks

In `Pie` the value decides between two lists. The list for `undefined` is put in, and it has no row to copy, because the page gives a function for the rows and that list is empty in the HTML. The script ends with "Cannot read properties of null (reading 'cloneNode')", and the pie follows neither its state nor its select.
