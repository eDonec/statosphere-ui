# A control bound to a prop loses what the visitor did before the script ran

Severity: medium. `statosphere` 0.4.0 to 0.6.0.

## Smallest code

```tsx
function Tied({ on }: { on: boolean }) {
  return <input type="checkbox" checked={on} />;
}

export function Page() {
  let on = $state(false);
  return (
    <p>
      <Tied on={on} />
      <button type="button" onClick={() => (on = !on)}>Toggle</button>
    </p>
  );
}
```

Decided: a control with no handler, as above, goes back to what the state says. The case that counts has the handler of a controlled field:

```tsx
function Tied({ on, onChange }: { on: boolean; onChange: (on: boolean) => void }) {
  return <input type="checkbox" checked={on} onChange={(event) => onChange(event.currentTarget.checked)} />;
}

export function Page() {
  let on = $state(false);
  return (
    <p>
      <Tied on={on} onChange={(next) => (on = next)} />
      <output>{on ? "on" : "off"}</output>
    </p>
  );
}
```

## Expected

The page is ready before the script. A visitor on a slow connection ticks the box, or comes back to the page and the browser puts the tick back. When the script starts, it takes that value as the change it is, by running the `onChange` of the author, or leaves the control alone until the state changes.

The guide (`state`) promises it for a control bound to state of its own component: "A value the browser restores after a reload is read back into the state." One component further down it does not hold.

## What happened

The attach function writes the state into the control at once, and again at every `pageshow`:

```js
n=()=>{e.checked=t};…let c=()=>{n()};c(),addEventListener("pageshow",c)
```

The tick is gone, without an event. The same goes for the text of an `<input value={text}>`.

## Blocks

Nothing, but every controlled field of a form has it: Checkbox, Switch, RadioGroup, Input. The components of this library keep an early change where the value is their own (`defaultChecked`), because then the native control holds it.

Still in 0.8.1: the tick made before the script runs is gone once it has started.
