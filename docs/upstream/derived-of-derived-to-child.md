# A `$derived` of a `$derived` that mixes a live prop with state is refused as a prop

Severity: high, a fault. `statosphere` 0.4.0.

## Smallest code

```tsx
function Child({ text }: { text: string }) {
  return <p>{text}</p>;
}

function Field({ value = "" }: { value?: string }) {
  let own = $state("a");
  const chosen = $derived(value || own);
  const text = $derived(`${chosen}!`);
  return (
    <div>
      <button type="button" onClick={() => (own = "b")}>Change</button>
      <Child text={text} />
    </div>
  );
}

export function Page() {
  let value = $state("");
  return (
    <div>
      <button type="button" onClick={() => (value = "c")}>Set</button>
      <Field value={value} />
    </div>
  );
}
```

## Expected

It compiles: `text` is a `$derived` with a name.

## What happened

```text
SS1900 State that reaches the prop `text` of `<Child>` by a way the compiler does not follow is not supported.
Fix: Name the value first, `const text = $derived(text);`, and pass `text={text}`.
```

It compiles when `text` reads `value` and `own` itself, and when `chosen` reads only one of the two. The advice of the message names the value after itself.

## Blocks

Every component with a controlled and an uncontrolled form that hands a computed value to a part, when the choice is made with `||` or `??` on the live prop.

## Still in 0.6.0

`<Calendar selected={date} onSelect={…}>` with `date` from `$state` is refused for this reason (`days` of `CalendarMonth`), so a calendar controlled by the page does not compile. It is the first sample of the calendar page.
