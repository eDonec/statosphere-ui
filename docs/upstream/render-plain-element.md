# A plain element given as a prop takes nothing from the component that shows it

StatoSphere 0.6.0. Severity: high. It is the form that shadcn's documentation shows, so everyone who pastes from there meets it.

## Code

```tsx
function Item({ render, children, ...props }: { render?: JSX.Element } & JSX.IntrinsicElements["div"]) {
  const attributes = { "data-slot": "item", class: "flex gap-2", ...props };
  return render ? <>{render}</> : <div {...attributes}>{children}</div>;
}

export default () => (
  <Item render={<a href="/x" class="underline" />} onClick={() => console.log("part")}>
    Text
  </Item>
);
```

## Expected

What Base UI does with `render={<a href="/x" class="underline" />}`:

```html
<a href="/x" data-slot="item" class="underline flex gap-2">Text</a>
```

and a click on it runs the handler of the part.

## What happened

`<a href="/x" class="underline"></a>`. A component gets an element that is finished: it can place it, but it can give it no attribute, no child and no handler. Nothing says so.

## What we need

A way for a component to show an element that it was given with more attributes and children, decided in the build.

1. **Attributes** of the part are added to the element.
2. **`class`** is joined, that of the element first.
3. **`style`** is merged property by property. The element's own value wins.
4. **Any other attribute** that both have: the element's own wins.
5. **Handlers** of both run, that of the element first. In Base UI it can stop the other with `event.preventBaseUIHandler()`; `event.defaultPrevented` would be enough for us.
6. **`ref` and `use`** of both stay.
7. **Children**: those of the element if it has any, else those of the part.
8. **When the element is a component**, such as `render={<Button variant="outline" />}`, the same attributes and children reach it as props, under the same rules. Today it reads them from a context by hand, so a component of an author who does not know that context fails.
9. **Nested**: `<DialogTrigger render={<SidebarMenuButton render={<a href="/x" />} />}>` puts the attributes of all three on the `<a>`.
10. An element that cannot take them, such as a fragment, a text or `null`, is refused with a message that names the prop.

The page of a site that uses it needs no more script than one that writes the element by hand.

## What it blocks

No example waits. Every part with `render` stops the build for a plain element and shows the function to write in its place: `render={(props) => <a href="/x" {...props} />}`. With this, that check, the context `Slot` and its `{...slot?.attributes}` in every part go away, and what is pasted from shadcn's documentation works as it is.

Still in 0.8.1: the page holds `<a href="/" class="underline"></a>`, without the attributes and the text of the part.

## The same with `<Slot>`

`<Slot>` of StatoSphere (branch `feat/slot`) is the way that is asked for above. The use stays word for word:

```tsx
import { type Children, Slot } from "statosphere";

function Item({ render, children, ...props }: { render?: JSX.Element; children?: Children } & Omit<JSX.IntrinsicElements["div"], "children">) {
  return <Slot of={render ?? <div />} data-slot="item" class="flex gap-2" {...props}>{children}</Slot>;
}

export default () => (
  <Item render={<a href="/x" class="underline" />} onClick={() => console.log("part")}>
    Text
  </Item>
);
```
