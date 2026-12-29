# A handler that only serves an optional handler prop ships when no one passes the prop

Severity: medium. `statosphere` 0.4.0. Right output, needless script.

## Smallest code

```tsx
function Item({ onOpenChange }: { onOpenChange?: (open: boolean, event: Event) => void }) {
  return (
    <details onClick={(event) => onOpenChange?.(!event.currentTarget.open, event)}>
      <summary>Title</summary>
      Text
    </details>
  );
}

export default function Page() {
  return <Item />;
}
```

## Expected

The page has no script. The build knows that this use of `Item` passes no `onOpenChange`, so the handler can do nothing. Failing that, a way to say it: `onClick={onOpenChange && ((event) => …)}`, which is `SS1200` today.

## What happened

The page gets the attach function of `Item`. A plain `Accordion`, which is `<details name>` and works without script, ships 1,757 B (788 B gzip) to serve handlers that nobody gave.

## Blocks

Nothing. It costs script on every page with a plain `Accordion`, `Checkbox`, `Switch`, `RadioGroup` or `ToggleGroup`: native controls that a form reads, resets and checks without script. A page of plain forms could have none.

Still in 0.7.0: the `<details>` still has `data-c` and its attach function.
