# A fixed use of a part follows state when its value comes through a context

Open, for a version after 0.11.0.

Severity: low. StatoSphere, early build of 0.11.0.

## Smallest code

```tsx
import { Slot } from "statosphere";
import type { Children, JSX } from "statosphere";

type P = JSX.IntrinsicElements["button"];

const Held = $context<{ value: string }>();

function Item({ value, children }: { value: string; children?: Children }) {
  return <li><Held.Provider value={{ value }}>{children}</Held.Provider></li>;
}

function Trigger({ render, children, ...props }: P & { render?: JSX.Element | ((props: P) => JSX.Element) }) {
  const { value } = $use(Held);
  return <Slot of={render ?? <button />} type="button" data-value={value} {...props}>{children}</Slot>;
}

function Stand({ own, children, ...props }: P & { own?: boolean }) {
  return <button {...props} {...(own ? { title: "mine" } : {})}>{children}</button>;
}

function Listed() {
  let some = $state<string[]>([]);
  return (
    <div>
      <button type="button" onClick={() => (some = ["a"])}>Fill</button>
      {some.map((one) => <Item key={one} value={one}><Trigger>{one}</Trigger></Item>)}
    </div>
  );
}

export default () => (
  <div>
    <Item value="a"><Trigger render={<Stand own />}>A</Trigger></Item>
    <Listed />
  </div>
);
```

## Expected

It builds. `Stand` is used only where the value is fixed, and nothing in the browser ever writes to its element. It does build when `value` is a prop of `Trigger` itself, without the context, and it builds without `<Listed />`.

## What happened

`SS1900` at `{...(own ? { title: "mine" } : {})}`: "A spread after one that holds a live prop, which it could replace", because "`<Slot of={render} data-value={…}>`" takes state from `<Held.Provider value={…}>`.

## What the compiler would need

To tell the uses of a part apart by the provider they stand in, as it already does by the props they are given: the part inside `<Item value="a">` reads a fixed field.

## What it blocks

The items of a Navigation Menu cannot come from a list that the browser fills. `NavigationMenuItem` could give its value on as a field, and that builds. But then one page with such a list makes the build refuse other pages, where the `render` of a `NavigationMenuTrigger` is a component that adds attributes after those it is given. So `NavigationMenuItem` keeps a value that only the build can give, and a list in the browser stops the build with `SS1400`.
