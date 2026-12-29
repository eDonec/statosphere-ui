# A list in state cannot stand inside the children of a component

Severity: blocks the array fields of the forms pages, and every list in a `Card`, a `FieldSet`, a `Dialog` or another container. `statosphere` 0.4.0 and 0.5.0.

`client-rows-composition.md` is about components inside a row. This one is about a component around the list. There is a fix in the message, but it does not fit: the list and the button that adds to it share one `$state`.

## Smallest code

```tsx
import type { Children } from "statosphere";

function Box({ children }: { children?: Children }) {
  return <fieldset>{children}</fieldset>;
}

export function Emails() {
  let emails = $state([1]);

  return (
    <Box>
      <button type="button" onClick={() => (emails = [...emails, emails.length + 1])}>Add</button>
      <div>
        {emails.map((email) => (
          <p key={email}>{email}</p>
        ))}
      </div>
    </Box>
  );
}
```

## Expected

It compiles. `Box` is known when `Emails` is compiled: its children stand in a `<fieldset>`, so the list has a path from the root of the component through host elements. A `{count}` in the same place compiles, and so does the `<button>` with its handler.

## What happened

```text
SS1900  src/components/list.tsx:14:9
  A client list that is not reached through host elements is not supported.
  The browser finds the list from the root of the component, by the elements between.
  Fix:  Move the list to a component of its own and use that here: `<Card><Rows /></Card>`.
```

With `<fieldset>` in place of `<Box>` it compiles.

## What it blocks

The sample `emails-form.tsx` in `apps/www/content/docs/forms/state.mdx`, and any interface that puts rows in one of our containers. Moving the rows to a component of their own means that they get the list as a prop and hand every change back up.

## Beside it

`<Textarea value={text} />` with `text` from `$state` is refused too (SS1900), because `Textarea` passes `value` on in its spread. That one is answered by the message: `packages/ui/src/ui/textarea.tsx` has to take `value` out of the props and write it on the element.
