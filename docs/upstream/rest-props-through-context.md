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
- `render` of the parts that follow state themselves: `Accordion`, `Collapsible`, `ComboboxItem`, `DropdownMenuCheckboxItem`, `DropdownMenuRadioGroup`, `DropdownMenuRadioItem`, `NavigationMenu`, `ProgressIndicator`, `ProgressValue`, `RadioGroup`, `SelectItem`, `SelectTrigger`, `SelectValue`, `Slider`, `Tabs`, `TabsTrigger`, `TabsContent`, `ToastViewport`, `Toggle` and `ToggleGroup`. What they give to the element of a `render` holds state, such as `aria-selected`. The ledger cases of Base UI for it name this report.

The components are not changed.

In 0.8.1: `SS1900` for `...props` in `Trigger`, and `SS1001` for its root, with the handler and with state.
