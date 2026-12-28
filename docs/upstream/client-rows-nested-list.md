# A row of a list held in state cannot hold a list

Severity: blocks. `statosphere` 0.4.0. Together with `client-rows-composition.md`.

## Smallest code

```tsx
interface Part {
  id: string;
  type: "text" | "reasoning" | "tool";
  text: string;
}

interface Message {
  id: string;
  parts: Part[];
}

export function Chat({ first }: { first: Message[] }) {
  let messages = $state(first);

  return (
    <div onClick={() => (messages = messages.map((message) => ({ ...message, parts: message.parts.slice(1) })))}>
      {messages.map((message) => (
        <article key={message.id}>
          {message.parts.map((part) => (part.type === "text" ? <p key={part.id}>{part.text}</p> : <pre key={part.id}>{part.text}</pre>))}
        </article>
      ))}
    </div>
  );
}
```

## Expected

The inner list is kept per outer row, by the key of the inner item, at any depth.

## What happened

`SS1312 A row of this list holds a list of its own.` The advice, to flatten the data, changes the markup: `article` is the unit that a scroller anchors to, that a screen reader reads and that a footer belongs to. A message is by definition a list of parts, and a trace is a list of steps inside a part.

## Blocks

Any transcript that shows more than one part in a message: reasoning, tools, sources, attachments, questions with choices from state, trees that load, grouped results.
