# A list that filters and sorts cannot use a component as its row or stand in one

Severity: blocks the data table. `statosphere` 0.4.0.

A projection is the right tool for a table whose rows are known in the build: every row is in the HTML, and the browser hides, shows and moves them. All that stands in such a row compiles today: checkboxes, menus, cells that hide. Two rules keep the table itself out.

## Smallest code

The row is a component that passes the rest of its props on:

```tsx
import type { Children } from "statosphere";

function Row({ class: look, children, ...props }: { children?: Children } & JSX.IntrinsicElements["tr"]) {
  return <tr class={["row", look]} {...props}>{children}</tr>;
}

export function Names({ names }: { names: string[] }) {
  let query = $state("");
  return (
    <div>
      <input value={query} onInput={(event) => (query = event.currentTarget.value)} />
      <table>
        <tbody>
          {names.filter((name) => name.includes(query)).map((name) => (
            <Row key={name}><td>{name}</td></Row>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

The list stands in the children of a component:

```tsx
function Body({ children }: { children?: Children }) {
  return <table><tbody>{children}</tbody></table>;
}
```

with `<Body>` in place of `<table><tbody>`, and a plain `<tr key={name}>` as the row.

## Expected

Both compile. The call of `Row` shows which props it is given, and `hidden` is not among them; where it is, the refusal is right. `Body` puts its children in a `<tbody>`, so the list has a path through host elements. A list held in state is accepted there since 0.7.0.

## What happened

```text
SS1900 A spread attribute on the element of `<Row>` as the row of a projection is not supported.
The projection sets `hidden` on the row, and the object could hold one too.
Fix: Write out the attributes that `{...props}` holds.
```

```text
SS1900 A projection that is not reached through host elements is not supported.
Fix: Move the list to a component of its own and use that here: `<Card><Rows /></Card>`.
```

Neither fix fits. A part of a library cannot list every attribute of a `<tr>`. And the search field, the header, the rows and the pager share one state, so the rows cannot leave the component, whose own root would have to be a `<tbody>`, which is a component here too.

## Blocks

`data-table-demo`, `data-table-rtl`, the tables of the tasks page and of the dashboard: each is `<Table><TableBody>{rows.map((row) => <TableRow key={row.id}>…)}`.

`docs/held/blocks/dashboard-01/components/data-table.tsx` is such a table, finished but for this. It meets a third face of the same rule: its root is a component, `<Tabs>`, and that is refused with `SS1900 A component with a projection whose root cannot hold a <script> is not supported`.

Still in 0.7.0: `SS1900` for the spread on the element of `Row`.
