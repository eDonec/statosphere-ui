# A fixed list is refused because of a live one on another page

Open in 0.12.0 and in the local build 612ddb422. There the code below passes, but the real chart is still refused.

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

## Expected

The first page holds no state, so the build calls its function and writes "other" and "second". It does so once the second page is taken away. The guide says that the uses without state stay static.

## What happened

SS1900 in the first page: "A root that `Page$shape` chooses by `index` … which takes state from `<List rows={…}>` in src/pages/live.tsx". The message names a page that has nothing to do with this one.

## What it blocks

`shape` of a bar and `dot` of a line cannot choose between two elements as shadcn/ui's chart-bar-active does it, because another chart of the site has live data. The chart sets the attributes of one `<Rectangle>` by a condition each.
