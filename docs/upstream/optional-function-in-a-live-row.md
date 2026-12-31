# A row with an optional function and a fallback is refused although the page gives the function

Open in 0.12.0, closed in the local build 612ddb422. Delete this report with the version that brings it.

Severity: high. It blocks `Pie` with `activeIndex`.

## Smallest code

```tsx
type Draw = (props: { n: number }) => JSX.Element;

const Item = ({ n, on, draw }: { key?: number; n: number; on: boolean; draw?: Draw }) => (
  <li hidden={!on}>{draw ? draw({ n }) : <u>{n}</u>}</li>
);

export function List({ rows, active, draw }: { rows: readonly number[]; active: number; draw?: Draw }) {
  return <ul>{rows.map((n, i) => <Item key={i} n={n} on={active === i} draw={draw} />)}</ul>;
}
```

```tsx
import { List } from "../list";

export default function Page() {
  let active = $state(0);
  return <main><button onClick={() => (active = 1)}>Next</button><List rows={[1, 2]} active={active} draw={({ n }) => <b>{n}</b>} /></main>;
}
```

## Expected

The page builds. The list is fixed, `draw` is known at build, and only `hidden` follows `active`. With `{draw!({ n })}` in place of the choice, the same page builds.

## What happened

SS1001 at `draw({ n })`: "`Item` is a live component and returns what `draw` makes, and the compiler cannot find a function that is given for it. […] No page or component of the site gives it one that it can see." The page does give it one, through `List`.

The list is not needed: `<Item n={1} on={active === 0} draw={…} />` written in the page is refused too. It makes no difference whether the list is a prop or a `$derived`, or whether the function returns one element or a choice of two.

## What it blocks

`Pie` with `activeIndex`, and with it chart-pie-interactive: `shape` is optional, and a plain sector stands in for it. In a site that also has a pie with live rows, SS1134 comes at the function instead; see optional-function-beside-a-live-list.md.
