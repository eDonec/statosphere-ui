# A list over a `$derived` is refused when another prop is live

Open in 0.12.0.

Severity: medium. StatoSphere 0.12.0.

## Smallest code

```tsx
const Item = ({ size, on }: { key?: number; size: number; on: boolean }) => <li hidden={!on}>{size}</li>;

export function List({ rows, active }: { rows: readonly number[]; active: number }) {
  const sizes = $derived(rows.map((row) => row * 2));
  return <ul>{sizes.map((size, i) => <Item key={i} size={size} on={active === i} />)}</ul>;
}
```

```tsx
import { List } from "../list";

export default function Page() {
  let active = $state(0);
  return <main><button onClick={() => (active = 1)}>Next</button><List rows={[1, 2]} active={active} /></main>;
}
```

## Expected

`sizes` follows no state here, because `rows` is fixed. The list is fixed and each `Item` follows `active`. With `rows.map(…)` in the `return` in place of `sizes.map(…)` the page builds and works.

## What happened

SS1900 at `sizes.map(…)`: "A text binding whose type is not `string` or `number` is not supported. The browser writes this text itself, because it follows `active`". The list is taken for a text. In a component with more parts SS1134 follows, "Client code reaches `Item`".

## What it blocks

`Pie` with `activeIndex`, and with it chart-pie-interactive. The slices are a `$derived` of the rows, because the rows may follow state.
