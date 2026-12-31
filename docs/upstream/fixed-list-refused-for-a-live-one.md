# A fixed list is refused because of a live one on another page

Open in 0.12.0, half closed in the local build 612ddb422, where only the smallest code passes, and closed in the local build 70bd9a53c, where the real chart builds too. Delete this report with the version that brings it.

Severity: medium. One page decides whether another one builds. StatoSphere 0.12.0.

## Smallest code

```tsx
export const List = ({ rows, shape }: { rows: { name: string }[]; shape: (props: { index: number }) => JSX.Element }) => (
  <ul>
    {rows.map((row, index) => <Item key={row.name} index={index} shape={shape} />)}
  </ul>
);

const Item = ({ index, shape }: { key?: string; index: number; shape: (props: { index: number }) => JSX.Element }) => <li>{shape({ index })}</li>;
```

```tsx
import { List } from "../list";

export default () => <main><List rows={[{ name: "a" }, { name: "b" }]} shape={({ index }) => (index === 1 ? <b>second</b> : <i>other</i>)} /></main>;
```

```tsx
import { List } from "../list";

export default function Live() {
  let rows = $state([{ name: "a" }]);
  return <main><button onClick={() => (rows = [...rows, { name: "b" }])}>Add</button><List rows={rows} shape={({ index }) => <u>{index}</u>} /></main>;
}
```

## Still refused in the local build 612ddb422

The code above passes there. These two pages with the charts of this repository, as of df597d10, do not:

```text
import { Bar, BarChart } from "@statosphere/ui/charts";

export default () => <main><BarChart data={[{ a: 1 }, { a: 2 }]}><Bar dataKey="a" shape={({ index }) => (index === 1 ? <circle r="1" /> : <rect />)} /></BarChart></main>;
```

```text
import { Bar, BarChart } from "@statosphere/ui/charts";

export default function Live() {
  let data = $state([{ a: 1 }]);
  return <main><button type="button" onClick={() => (data = [{ a: 2 }])}>Change</button><BarChart data={data}><Bar dataKey="a" /></BarChart></main>;
}
```

SS1900 for `shape` in the first page, whose data are fixed. The second page gives no `shape`. The first page builds if the second is gone, if the second has a chart without a `<Bar>`, or if `shape` returns one root. The parts are `Bar` in `src/charts/bar.tsx` and `ShapedBars` and `Slot` in `src/charts/bar-shape.tsx`. Copies of them with contexts, two passes over the children, a frame, a spread and an optional `shape` all build, so what makes the difference is not found.

## Expected

The first page holds no state, so the build calls its function and writes "other" and "second". It does so once the second page is taken away. The guide says that the uses without state stay static.

## What happened

SS1900 in the first page: "A root that `Page$shape` chooses by `index` … which takes state from `<List rows={…}>` in src/pages/live.tsx". The message names a page that has nothing to do with this one.

## What it blocks

`shape` of a bar and `dot` of a line could not choose between two elements as shadcn/ui's chart-bar-active does it, because another chart of the site has live data. The chart sets the attributes of one `<Rectangle>` by a condition each.
