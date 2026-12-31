# A fixed list with a function is refused because a live one leaves the function out

Open in 0.12.0, closed in the local build 612ddb422. Delete this report with the version that brings it.

Severity: high. One page decides whether another one builds.

## Smallest code

```tsx
type Draw = (props: { index: number }) => JSX.Element;

export const List = ({ rows, draw }: { rows: readonly string[]; draw?: Draw }) => <ul>{rows.map((row, index) => <Item key={row} index={index} draw={draw} />)}</ul>;

const Item = ({ index, draw }: { key?: string; index: number; draw?: Draw }) => <li>{draw ? draw({ index }) : <i>{index}</i>}</li>;
```

```tsx
import { List } from "../list";

export default () => <html lang="en"><head><title>t</title></head><body><List rows={["a", "b"]} draw={({ index }) => <b>{index}</b>} /></body></html>;
```

```tsx
import { List } from "../list";

export default function Live() {
  let rows = $state(["a"]);
  return <html lang="en"><head><title>l</title></head><body><button onClick={() => (rows = ["a", "b"])}>Add</button><List rows={rows} /></body></html>;
}
```

## Expected

The first page holds no state, so the build calls its function. It does so once the second page is taken away.

## What happened

SS1134 at `<b>{index}</b>` in the first page: "Client code reaches `<b>`, which exists only at build time. `<List>` calls `draw` in the browser too." No live list has a `draw`.

It is the same when the rows come through a context in place of a prop.

## What it blocks

`shape` and `label` of `Pie`, and `tick` of `PolarAngleAxis`: chart-pie-donut-active, chart-pie-interactive, chart-pie-label-custom and chart-radar-label-custom. All charts share the context of the rows, so one chart with live data, of any kind and anywhere in the site, is enough. The whole website does not build. In the parts themselves SS1900 follows, at `Pie` ("A default of the function `label`"), at `Name` in the same file, and at `PolarAngleAxis` ("A default of the function `tick`").
