# A component in a row of a list held in state cannot have a `$ref`

Severity: blocks streaming Markdown. `statosphere` 0.4.0 and 0.5.0.

## Smallest code

```tsx
function Markdown({ text }: { text: string }) {
  const root = $ref<HTMLDivElement>();

  $effect(() => {
    root.textContent = text;
  });

  return <div ref={root}></div>;
}

export function Chat() {
  let messages = $state<{ id: string; text: string }[]>([]);

  return (
    <div>
      <button type="button" onClick={() => (messages = [...messages, { id: String(messages.length), text: "Hello" }])}>Add</button>
      {messages.map((message) => <Markdown key={message.id} text={message.text} />)}
    </div>
  );
}
```

## Expected

The component is instantiated once per row and has one element per instance, so `$ref` means the same as anywhere else. `$ref` in the row of the list itself stays refused, that is what `$ref.all` is for. A behaviour (`use={fn.with(props)}`) in a row whose props follow the row would serve as well, if it had a way to receive new props.

## What happened

`SS1900 A statement before the return that is not a $state, a $derived, an $effect, a $resource, a $use or a function in the component Markdown, which a client-list row uses, is not supported.`

`$effect` is accepted there, and cannot reach an element.

## Blocks

Markdown that arrives while it is read (`MessageMarkdown`, `CodeBlock` streaming, reasoning), row components that measure, focus or animate themselves.
