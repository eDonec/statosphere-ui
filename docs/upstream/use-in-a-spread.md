# A behaviour cannot reach the element that an author puts in place of ours

StatoSphere 0.4.0. Severity: medium.

## Code

```tsx
import bar from "./bar.client";

type Attributes = JSX.IntrinsicElements["div"];

function Menubar({ render, ...props }: { render?: (props: Attributes) => JSX.Element } & Attributes) {
  const attributes = { role: "menubar", ...props, use: bar.with({ loop: true }) } as Attributes;
  return render ? <>{render(attributes)}</> : <div {...attributes} />;
}

export default () => <Menubar render={(props) => <nav {...props} />} />;
```

## Expected

The `<nav>` starts the behaviour. `use` is known when the page is rendered, as every other attribute of the spread is.

## What happened

`stato check` accepts it. The build stops: `The spread on this <nav> holds the attribute "use". It is read by the compiler, so it is written on the element itself.`

## What it blocks

`render` on every part that has a behaviour: `Menubar`, `NavigationMenu`, `Command`, and the popups of all menus. Triggers are not affected, because their behaviour stands on the popup. Waiting for it: the cases "prop: render" of these parts in `parity/tests`.
