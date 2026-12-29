# A row that comes from state cannot call a function that the page gave to the root

StatoSphere 0.9.0 (`release/0.9.0`, a1b1d30cd). Severity: high for Select and Combobox. No page can add, remove or filter their rows from state.

## Code

```tsx src/components/list.tsx
import type { Children } from "statosphere";

interface Country { code: string; name: string }

const Root = $context<{ picked: string; textOf: (one: Country) => string }>();

export function List({ picked, textOf, children }: { picked: string; textOf: (one: Country) => string; children: Children }) {
  return (
    <div role="listbox">
      <Root.Provider value={{ picked, textOf }}>{children}</Root.Provider>
    </div>
  );
}

export function Row({ value }: { value: Country }) {
  const { picked, textOf } = $use(Root);
  return <div role="option" aria-selected={value.code === picked}>{textOf(value)}</div>;
}
```

```tsx src/pages/index.tsx
import { List, Row } from "../components/list";

const all = [{ code: "US", name: "United States" }, { code: "CA", name: "Canada" }];

function Example() {
  let rows = $state(all);
  return (
    <div>
      <button type="button" onClick={() => (rows = rows.slice(1))}>Remove the first</button>
      <List picked="CA" textOf={(one) => one.name}>{rows.map((one) => <Row key={one.code} value={one} />)}</List>
    </div>
  );
}

export default function Home() {
  return <main><Example /></main>;
}
```

This is `itemToStringLabel`, `itemToStringValue` and `isItemEqualToValue` of Base UI. The page says once, on the root, how a value is written and compared, and each item uses it.

## Expected

The page builds. The function stands in the source of the page, so the script of the row can call it there, as it calls a handler that came down through a context. It reads no state here. The same holds for a function of module scope, `textOf={nameOf}`.

With fixed rows the same components build today and are right.

## What happened

SS1131 at `textOf(value)`: "Client code reads `textOf`, whose type `(one: Country) => string` cannot be written into the page as JSON." It is the same for the arrow function and for one of module scope. Its fix, to convert the value in the component body first, does not fit a row that the browser makes.

## What waits

`changing-rows/*` on the branch `controlled`: `SelectRemoved`, `SelectReplaced`, `ComboboxFiltered`, `ComboboxReversed`. `SelectItem` and `ComboboxItem` call `key`, `label` and `same` of their root, which use the three functions of the page where they are given. With them wait the tests of Base UI for dynamic items (5), for `filteredItems` (3) and for items that load later (2).

`data-table` and any list that a page filters itself need it too. The components are not changed.
