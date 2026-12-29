# A live component whose root is another live component gives its data to the wrong parameter

StatoSphere 0.6.0. Severity: high. An internal error, no diagnostic. The same message as `root-is-live-with-data.md`, met with other code. A fix is on its way in 0.8.0.

## Code

```tsx
function Watch({ children, refuse = "" }: { children: Children; refuse?: string }) {
  return (
    <form onChange={() => console.log(refuse)}>
      <button type="button">Before</button>
      {children}
    </form>
  );
}

export const Page = () => (
  <Watch>
    <Chips onMouseDown={(event) => event.preventDefault()} />
  </Watch>
);
```

`Page` is live because of its handler, and its root is `Watch`, whose children stand beside an element.

## Expected

A page with both handlers.

## What happened

The build stops: `Cannot create property 'write' on string ' '`.

## What waits

`combobox/ChipsRefuse` and `combobox/Clicks` in `packages/ui/test/site/src/cases/combobox.tsx` stand in a `<div>`, which keeps the site of the cases building. Take the two away with the fix. The component is not changed, and the tests run.

Still in 0.7.0: `check` passes and `build` stops with the same message.
