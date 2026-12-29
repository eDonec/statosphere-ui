# A live prop at a use in another file stops the rows of a projection

Severity: medium. `statosphere` 0.8.0 (`0ee408f92`). Refused at build time with `SS1900`, and the message does not name the use that causes it.

## Smallest code

`src/ui/row.tsx`:

```tsx
import type { JSX } from "statosphere";

export const Row = (props: JSX.IntrinsicElements["tr"]) => <tr {...props} />;
```

`src/pages/index.tsx`:

```tsx
import { Row } from "../ui/row";

function List({ items }: { items: { id: string }[] }) {
  let text = $state("");
  const found = $derived(items.filter((item) => item.id.includes(text)));
  return (
    <div>
      <input value={text} onInput={(event) => (text = event.currentTarget.value)} />
      <table>
        <tbody>
          {found.map((item) => (
            <Row key={item.id}>
              <td>{item.id}</td>
            </Row>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default () => <List items={[{ id: "one" }, { id: "two" }]} />;
```

`src/pages/other.tsx`:

```tsx
import { Row } from "../ui/row";

function Other() {
  let shut = $state(false);
  return (
    <div>
      <button type="button" onClick={() => (shut = !shut)}>Row</button>
      <table>
        <tbody>
          <Row hidden={shut}>
            <td>Other</td>
          </Row>
        </tbody>
      </table>
    </div>
  );
}

export default () => <Other />;
```

## Expected

Both pages build. If they cannot, the message names the file and the line of `<Row hidden={shut}>`.

## What happened

```
SS1900  src/pages/index.tsx:12:14
`<Row>` as the row of a projection, where another use passes it a `hidden` that follows state, is not supported.
Fix:  Give the row a component of its own, or show and hide the other use with a condition.
```

Without `other.tsx` the page builds. In one file it is the same: `<Row hidden={found.length > 0}>` beside the rows is refused. A plain `<tr hidden>` there, a condition around the `<Row>`, and a live `title` in place of `hidden` all build.

## Blocks

Nothing now: the three tables of the site write their "No results." row in a condition. A site that uses `TableRow` for a data table cannot write `<TableRow hidden={state}>` on any of its pages, and learns of it at the table.

In 0.8.1: the same `SS1900`.
