# A component cannot tell that its children are a string

Severity: medium. `statosphere` 0.4.0.

## Smallest code

```tsx
import type { Children } from "statosphere";

function Lines({ children }: { children?: Children }) {
  return (
    <pre>
      {typeof children === "string" ? children.split("\n").map((line) => <span>{line}</span>) : children}
    </pre>
  );
}

const code = "one\ntwo";

export default () => (
  <main>
    <Lines>{code}</Lines>
    <Lines children={code} />
  </main>
);
```

## Expected

Both give `<pre><span>one</span><span>two</span></pre>`. `Children` includes `string`, and an only child that is one expression is that value everywhere else JSX is used. The same holds for `{""}`, `{[]}`, `{null}` and `{false}`: a component has to see that it was given nothing.

## What happened

The second gives the spans. In the first `children` is always an `Html` object, whatever stands between the tags, so the type names cases that never come, the branch is dead and nothing says so. `{undefined}` and `{""}` arrive as an `Html` object too, so a test for "no children" is wrong as well.

Written between tags is how everyone writes it, and `children={code}` is refused by most linters.

## Blocks

`<CodeBlockContent lineNumbers>{code}</CodeBlockContent>`, which numbers the lines of a string, and `<CodeBlockLine>{line}</CodeBlockLine>`, which keeps an empty line copyable. Every component of the library that shows something else when it has no children (`FieldError`, `ComboboxValue`, `SelectValue`) meets it too.

A part inside the `render` of another part takes the children of the outer one when it has none itself: `<DropdownMenuTrigger render={<SidebarMenuButton tooltip="Team" />}>Team</DropdownMenuTrigger>`. Passed on between tags, "none" becomes an object and the button loses its text, so `ButtonPart` and the parts of the sidebar pass `children={children}`. The other parts with `render` still pass it between tags and lose the text when they are nested twice.

Waiting for it, red: `packages/ui/test/browser/code-block.test.ts`, "splits a text into numbered lines, without the last line break" and "a selection keeps empty lines and leaves the numbers out".

`<ComboboxItem value={item}>{item}</ComboboxItem>` writes the name twice, as its text and in `data-label`, and keeps the old name when a script gives the row a new text.

Still in 0.7.0: between the tags the string still gives `<pre>one two</pre>`, and as a prop the two spans.
