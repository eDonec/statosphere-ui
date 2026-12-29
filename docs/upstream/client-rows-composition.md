# Rows of a list held in state cannot use compound components

Severity: blocks. `statosphere` 0.4.0 and 0.5.0.

A list held in state is where most of an interface built from components lives: chat messages, toasts, attachments being uploaded, table rows, command results. The parts of this library are compound (`<Message><MessageContent><Bubble><BubbleContent>…`), and none of them can stand in such a row.

## Smallest code

```tsx
import type { Children } from "statosphere";

interface Entry {
  id: string;
  role: "user" | "assistant";
  text: string;
}

function Bubble({ align = "start", class: extra, children, ...props }: { align?: "start" | "end"; children?: Children } & JSX.IntrinsicElements["div"]) {
  return (
    <div data-slot="bubble" data-align={align} class={["cn-bubble", extra]} {...props}>
      {children}
    </div>
  );
}

function Card({ entry, onRemove }: { entry: Entry; onRemove?: (id: string) => void }) {
  return (
    <li>
      <Bubble align={entry.role === "user" ? "end" : "start"}>{entry.text}</Bubble>
      {entry.role === "user" ? <i>you</i> : <b>model</b>}
      <button type="button" onClick={() => onRemove?.(entry.id)}>Remove</button>
    </li>
  );
}

export function Chat() {
  let entries = $state<Entry[]>([]);

  return (
    <div>
      <button type="button" onClick={() => (entries = [...entries, { id: String(entries.length), role: "user", text: "Hello" }])}>Add</button>
      <div>
        {entries.map((entry) => (
          <Bubble key={entry.id} align={entry.role === "user" ? "end" : "start"}>
            <Bubble>{entry.text}</Bubble>
          </Bubble>
        ))}
      </div>
      <ul>
        {entries.map((entry) => (
          <Card key={entry.id} entry={entry} onRemove={(id) => (entries = entries.filter((other) => other.id !== id))} />
        ))}
      </ul>
    </div>
  );
}
```

## Expected

Both lists compile. What a component may hold elsewhere under a condition on state, it may hold in a row: `children`, a rest spread, a condition with JSX, other components, a handler prop. A component with no state of its own, such as `Bubble`, can be put into the template of the row and cost nothing.

## What happened

`SS1900` for each of:

- `Children of <Bubble> in a client-list row`
- `A spread attribute in the component Bubble, which a client-list row uses`
- `A handler passed to <Card> in a client-list row`
- `JSX in an expression … in the component Card`
- `A component or a tag held in a variable in the component Card`

## Blocks

Every live transcript: the examples of Message, MessageScroller, Bubble, Attachment, Trace, `ai-sdk-helper-demo`, `chat-demo`, prompt input, tool approval. Also any list of ours whose rows change.

`Toast` and `Sonner`, the whole of both: a toast is a row of a list that the page adds to at any time. It holds the icon of its type from the icon library of the site (`<Icon … />`, a component), a title, a description and an action that are there or not (conditions with JSX), a close button with a handler, and `$ref` and `$effect` to measure its height and to be swiped away (`client-rows-ref.md`). With them wait `toast-demo`, `toast-promise`, `toast-types`, `drawer-demo` and `drawer-rtl`, and 295 cases of the two libraries in the ledger.

`docs/held/form-state-array.tsx` is the example of array fields as it should be. It compiles with nine `SS1900` today. Move it to `apps/www/src/examples` when this is mended.
