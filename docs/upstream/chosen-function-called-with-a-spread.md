# A function that was chosen with `typeof` is refused in a row when its call has a spread

Open in the local builds 612ddb422 and 36ea952ce, closed in the local build 70bd9a53c. Delete this report with the version that brings it.

Severity: medium. It blocks a pie with its own `label` function in a site that also has a pie with changing rows and plain `label`.

## Smallest code

```tsx src/parts/list.tsx
type Draw = (props: { n: number; end: string }) => JSX.Element;

const given = (n: number) => ({ n });

const Item = ({ n, draw }: { key?: number; n: number; draw?: Draw }) => <li>{draw ? draw({ ...given(n), end: "." }) : <u>{n}</u>}</li>;

const Items = ({ rows, draw }: { rows: readonly number[]; draw?: Draw }) => <ul>{rows.map((n, i) => <Item key={i} n={n} draw={draw} />)}</ul>;

export const List = ({ rows, label }: { rows: readonly number[]; label: boolean | Draw }) => (<Items rows={rows} draw={typeof label === "function" ? label : undefined} />);
```

```tsx src/pages/index.tsx
import { List } from "../parts/list";

export default () => <main><List rows={[1, 2]} label={({ n }) => <b>{n}</b>} /></main>;
```

```tsx src/pages/live.tsx
import { List } from "../parts/list";

export default function Page() {
  let rows = $state([1, 2]);
  return <main><button type="button" onClick={() => (rows = [3])}>Change</button><List rows={rows} label /></main>;
}
```

## Expected

Both pages build. The page with the function has fixed rows, and the page with changing rows has no function.

## What happened

SS1900 at `draw({ ...given(n), end: "." })`: "A JSX expression that reads state and holds JSX is not supported. […] The prop `n` follows state, because […] `<List rows={…}>` in src/pages/live.tsx".

It needs both the choice and the spread:

| `List` passes on | Call in the row | Build |
| --- | --- | --- |
| `draw={label}` | `draw({ n })` | passes |
| `draw={label}` | `draw({ ...given(n), end: "." })` | passes |
| `draw={typeof label === "function" ? label : undefined}` | `draw({ n })` | passes |
| `draw={typeof label === "function" ? label : undefined}` | `draw({ ...given(n), end: "." })` | SS1900 |
