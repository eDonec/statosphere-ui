# A component in a row of a state list cannot take a value that only its build reads

Seen with statosphere 0.6.0. Severity: high.

```tsx
function Field({ id, start }: { id: string; start: string }) {
  const first = start.toUpperCase();
  return <input id={id} value={first} />;
}

export function Rows({ items }: { items: { id: string; start: string }[] }) {
  let all = $state(items);
  return <ul>{all.map((item) => <li key={item.id}><Field id={item.id} start={item.start} /></li>)}</ul>;
}
```

Expected: every use of `Field` in the site compiles, as it does outside a row.

Happened: each prop that reads the item is state, so the component is held to the rules of a live component at every use: `SS1105` on a constant made from the prop, `SS1104` on a statement that reads it, `SS1001` when it returns a provider.

In the library, `<Select defaultValue={item.type}>` and `<SelectTrigger id={…}>` in a row do not compile.

What it blocks: the table of `/examples/dashboard`. Each row opens a drawer whose three `Select` start at the values of the row. The paging, the selection and the change of order are written and wait on the branch `dashboard-rows`.

## A component whose root is a provider

```tsx
import type { Children } from "statosphere";

const Root = $context<{ name: string }>();

function Menu({ name, children }: { name: string; children: Children }) {
  return <Root.Provider value={{ name }}>{children}</Root.Provider>;
}

function Label() {
  const { name } = $use(Root);
  return <b>{name}</b>;
}

export function Menus() {
  let all = $state([{ id: 1, name: "one" }, { id: 2, name: "two" }]);
  return (
    <div>
      <button type="button" onClick={() => (all = [...all.slice(1), { id: 3, name: "three" }])}>Next</button>
      <ul>{all.map((item) => <li key={item.id}><Menu name={item.name}><Label /></Menu></li>)}</ul>
    </div>
  );
}
```

The same holds for a component that returns its provider. `<DropdownMenu>` in a row of a state list passes `stato check`; then the build stops at the first page that uses the component anywhere, a changelog page here:

```
`DropdownMenu` is a live component and returns `<MenuRoot>`, which gives something other than one HTML element.
```

Expected: the row compiles, or `check` refuses the row and names it. Nothing in the message leads to the list that caused it.

What it blocks: the menu of each row in `/examples/tasks` (branch `tasks-row-menu`) and in `/examples/dashboard`. The tasks page is on master without its last column.

Still in 0.8.1: `SS1105` for `first`. It names the use that passes the state now.
