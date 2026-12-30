# The rest of the props cannot go through a context to the element that a `render` names

StatoSphere 0.9.0 (`release/0.9.0`, a1b1d30cd). Severity: high for a component library. Every trigger, close button, menu item and link of ours that takes `render` is refused as soon as it also gets a handler or a prop that follows state.

## Code

```tsx src/components/slot.tsx
type Attributes = JSX.IntrinsicElements["button"];

const Slot = $context<Attributes | null>(null);

export function Button(props: Attributes) {
  const given = $use(Slot);
  return <button type="button" class="button" {...given} {...props} />;
}

export function Trigger({ render, ...props }: Attributes & { render: JSX.Element }) {
  return <Slot.Provider value={{ "aria-haspopup": "dialog", ...props }}>{render}</Slot.Provider>;
}
```

With a handler:

```tsx
const Example = () => <Trigger render={<Button>Open</Button>} onClick={() => console.log("open")} />;
```

With state:

```tsx
function Example() {
  let busy = $state(false);
  return (
    <div>
      <button type="button" onClick={() => (busy = !busy)}>Work</button>
      <Trigger render={<Button>Open</Button>} disabled={busy} />
    </div>
  );
}
```

This is `<DialogTrigger render={<Button />} onClick={…}>` of shadcn: the trigger writes no element of its own, and gives all that it got to the one it was handed.

## Expected

One `<button>`, with the handler, and with `disabled` that follows `busy`. With fixed props the same code builds today and is right:

```html
<button type="button" class="button" aria-haspopup="dialog" data-size="big">Open</button>
```

The function form, `render={(props) => <a href="/x" {...props} />}`, needs the same: the function gets the object, handlers included.

## What happened

SS1900 in `Trigger` at `...props`: "A use of `props` other than `props.name` and `{...props}` in a component with a live prop or a handler". Its fix is to name each prop. A library cannot: the page may give any handler and any attribute of the element.

## What waits

- `slots/HandlerOnRender` on the branch `controlled`: `<DrawerTrigger render={<Button variant="outline" />} onClick={…}>`. `packages/ui/src/lib/slot.tsx` hands the props on in `ButtonPart` and `Part`.
- A Combobox with `disabled` from state, for the same place: `ComboboxTrigger` gives it to `ButtonPart`, whose `render` puts it into the context.

The components are not changed.

In 0.8.1: `SS1900` for `...props` in `Trigger`, and `SS1001` for its root, with the handler and with state.

## The same with `<Slot>`

`<Slot>` of StatoSphere (branch `feat/slot`) answers this without a context. The uses with a handler and with state stay as they are above:

```tsx src/components/slot.tsx
import { type Children, Slot } from "statosphere";

type Attributes = Omit<JSX.IntrinsicElements["button"], "children"> & { children?: Children };
type Given = Attributes & { render?: JSX.Element | ((props: Attributes) => JSX.Element) };

export function Button({ children, ...rest }: Attributes) {
  return <button type="button" class="button" {...rest}>{children}</button>;
}

export function Trigger({ render, children, ...rest }: Given) {
  return <Slot of={render ?? <button type="button" />} aria-haspopup="dialog" {...rest}>{children}</Slot>;
}

export function Tip({ render, children, ...rest }: Given) {
  let over = $state(false);
  return (
    <Slot of={render ?? <button type="button" />} {...rest} data-tip={over ? "open" : "closed"} style={{ "--a-tip": "--tip", ...(rest.style as object) }} onPointerEnter={() => (over = true)}>
      {children}
    </Slot>
  );
}

export function Menu({ render, children, ...rest }: Given) {
  return <Slot of={render ?? <button type="button" />} aria-haspopup="menu" {...rest} style={{ "--a-menu": "--menu", ...(rest.style as object) }}>{children}</Slot>;
}
```

With a function, which gets the handler too:

```tsx
const Example = () => <Trigger render={(props) => <a href="#open" {...(props as object)} />} onClick={() => console.log("open")}>Open</Trigger>;
```

Two parts on one element, as a tooltip on the button of a menu. Both place their popup by a name that this element has to carry:

```tsx
const Example = () => <Tip render={<Menu render={<Button>Open</Button>} onClick={() => console.log("open")} />} />;
```

Expected: one `<button class="button" aria-haspopup="menu">`, whose `data-tip` turns to `open` under the pointer, whose handler runs, and whose `anchor-name` holds `--menu` and `--tip`. The last is what `merged` in `packages/ui/src/lib/slot.tsx` does today.

Two things in the parts make it so:

- Each part names its anchor in a property of its own, since `<Slot>` merges `style` by property and one `anchor-name` would win.
- Each part spreads `rest.style` into its own. The part between gets the style of the outer one in `rest`, and a `style` after `{...rest}` takes its place. A `style` that a page gives as a string has to be an object by then.

One rule joins the names, and a child does not inherit them:

```css
@property --a-tip { syntax: "*"; inherits: false }
@property --a-menu { syntax: "*"; inherits: false }
[style*="--a-"] { anchor-name: var(--a-menu, --none), var(--a-tip, --none) }
```
