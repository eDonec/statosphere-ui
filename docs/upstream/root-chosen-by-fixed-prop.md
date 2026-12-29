# A live component cannot choose its root by a prop that is fixed in the build

Severity: high. `statosphere` 0.4.0 to 0.7.0.

## Smallest code

```tsx
import type { Children } from "statosphere";

type Render = (props: { children?: Children }) => JSX.Element;

function Slot({ render, children }: { render: Render; children?: Children }) {
  return <>{render({ children })}</>;
}

function Badge({ render, children, ...props }: { render?: Render; children?: Children } & Omit<JSX.IntrinsicElements["span"], "children">) {
  return render ? <Slot render={render}>{children}</Slot> : <span {...props}>{children}</span>;
}

export function Filter() {
  let on = $state(false);
  return (
    <div>
      <Badge aria-pressed={on} onClick={() => (on = !on)}>Open</Badge>
      <Badge render={(props) => <a href="/">{props.children}</a>}>Link</Badge>
    </div>
  );
}
```

## Expected

It compiles. `render` never follows state, so each use has one root, known in the build. The use that passes `onClick` has the `span`, and its attach function binds the `span`. The use with `render` is static.

## What happened

`SS1001 Badge is a live component and must return one HTML element.` One use anywhere in the site that passes a handler or a value from state makes the component illegal for every use.

## Blocks

`onClick` and attributes that follow state on every part with `render`: `Badge`, `Item`, `BreadcrumbLink`, `ButtonGroupText`, and all triggers and closes of the overlays. `SidebarMenuButton`, `SidebarMenuAction`, `SidebarGroupAction` and `SidebarMenuSubButton` take no handler at all, even in a site where no use has `render`: the branch of `render` is refused although nothing reaches it. shadcn's `sidebar-09` puts `onClick` and `tooltip` on one `SidebarMenuButton`, and `sidebar-group-action` puts `onClick` on a `SidebarGroupAction`. `null` for a root has the same cause: `FieldError` returns nothing when it is given nothing, and may not once its `errors` follow state.

`render` itself is held back on the parts that pages do give state or handlers: `AvatarImage` (`src`, `onLoadingStatusChange`), `AvatarFallback` (`delay`), `Progress`, `ProgressIndicator`, `ProgressValue`, `Input` and `Button`. Adding it would make those pages illegal. The cases of Base UI for it stay open in the test ledger.

The block `sidebar-09`: its page gives `isActive` from state to `SidebarMenuButton`, which has `render`. The block `sidebar-06`: the items of its menus are links, and `DropdownMenuItem` has no `render` for this reason.

The block `dashboard-01`: the name in each row of its table is a `DrawerTrigger` with `render` and `onClick`, which tells the one drawer of the table what to show.

Still in 0.8.1: `SS1001` for `Badge`: it "must return one HTML element".

Still in 0.8.3, word for word: "`Badge` is a live component and must return one HTML element." The root of `NavigationMenu` waits for it too: nine cases of Base UI for its `render`. It is live in every use, because it handles its own event `navigationmenuchange`.

In 0.9.0 (`defbe3472`) it builds: a part takes `render` at one use, and handlers or state at another. The parts have `render` on the branch `render-parts`. What is still refused has reports of its own: `spread-object-hides-an-unset-prop.md` for a part that is wrapped, and `rest-props-through-context.md` for a handler or state beside a `render`.
