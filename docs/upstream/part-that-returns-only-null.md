# A part that returns only `null` gets a message about something else

Answered: a component is told by its JSX, so this stays refused. Since the local build 612ddb422 the message says so and names `return <></>`.

Severity: low, a message. StatoSphere 0.12.0.

## Smallest code

```tsx
const Held = $context<{ names: string[] }>();

function Note({ name }: { name: string }) {
  const { names } = $use(Held);
  names.push(name);
  return null;
}

export default () => <main><Held.Provider value={{ names: [] }}><Note name="a" /></Held.Provider></main>;
```

## Expected

It builds, as it does with `return <></>`. If a component must hold JSX to be one, the message says so.

## What happened

`SS1900` at `$use`, which names the global and not the missing JSX.

## What it blocks

Nothing: such parts return `<></>`.
