# A behaviour cannot stand on the root of a component that is live

Severity: medium. `statosphere` 0.4.0.

## Smallest code

```tsx
import grow from "./grow.client";

function Panel(props: { onClick?: () => void; class?: string }) {
  return <div {...props} use={grow} />;
}

export function Page() {
  return (
    <main>
      <Panel onClick={() => console.log("click")} />
    </main>
  );
}
```

## Expected

Both scripts start on the element: the handler is the author's, the behaviour is the component's.

## What happened

`SS1410 use is on the root of the live component Panel. That element already starts the component's own script, and one root can start only one.` The component compiles in every page but the one that gives it a handler or a class that follows state. The author of that page cannot change the component.

## Blocks

A handler, or a prop that follows state, on `DropdownMenuContent`, `ComboboxContent`, `TabsList` and `InputGroupAddon`. `SelectContent` has an element of its own inside the root, which holds the behaviour. The others have none, and an element more would change what they render.
