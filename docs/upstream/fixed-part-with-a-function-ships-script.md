# A fixed part that is given a function ships script when another page gives it state

Open in 0.12.0, closed in the local build 612ddb422. Delete this report with the version that brings it.

Severity: medium. The page is right, but it carries script that never does anything. StatoSphere 0.12.0.

## Smallest code

```tsx
import type { Children } from "statosphere";

type Format = (value: string) => string;
const Data = $context<{ data: string[] }>();
const Given = $context<{ format?: Format }>();

export const Card = ({ children }: { children: Children }) => <section>{children}</section>;

export const Chart = ({ data, children }: { data: string[]; children: Children }) => <Data.Provider value={{ data }}>{children}</Data.Provider>;

export const Axis = ({ format }: { format?: Format }) => <Given.Provider value={{ format }}><Ticks /></Given.Provider>;

function Ticks() {
  const { data } = $use(Data);
  const { format } = $use(Given);
  return <b>{format ? format(data[0]!) : data[0]}</b>;
}
```

The fixed page:

```tsx
import { Axis, Card, Chart } from "../parts";

function Example() {
  return <Card><Chart data={["a"]}><Axis format={(x) => `${x}!`} /></Chart></Card>;
}

export default () => <main><Example /></main>;
```

Another page of the same site:

```tsx
import { Axis, Card, Chart } from "../parts";

function Live() {
  let data = $state(["a"]);
  return <main onClick={() => (data = ["b"])}><Card><Chart data={data}><Axis format={(x) => `${x}!`} /></Chart></Card></main>;
}

export default () => <Live />;
```

## Expected

The fixed page has no script, as it has none without the other page.

## What happened

The fixed page ships 1526 B of script (860 B gzip): the module of `Ticks` and one that sets `$given` for `format`. Each of these changes alone brings it back to 0 B:

- the live page is gone
- `Axis` is given no `format`
- `<Card>` around the chart is gone, or a plain `<section>` stands there
- the `<Card>` stands in the page itself instead of in `Example`

Two related forms ship script as well: a part that reads `data` from the context and is given `format` as a prop, and an `Axis` with `if (!draws) return <></>` in front of its provider when the chart writes its children twice.

## What the compiler would need

To follow the function through the children of `Card` to this one use of `Axis`, as it already does without `Card`. No value that this use reads can change.

## What it blocks

Nothing stops. On 0.12.0 every fixed chart with a `tickFormatter` in a Card ships its axis, its rows and its scale beside a live chart: 7008 B gzip, each file by itself. With the local build it is 3102 B, the tooltip alone.
