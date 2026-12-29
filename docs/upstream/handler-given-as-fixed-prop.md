# A prop made of `handler !== undefined` is taken for state in the child

Severity: high. `statosphere` 0.4.0. Refuses code that is right.

## Smallest code

```tsx
function Row({ live, texts }: { live: boolean; texts: string[] }) {
  return (
    <ul>
      {[0, 1].map((at) => (
        <li>{live ? <button type="button">{texts[at]!}</button> : <span>{texts[at]!}</span>}</li>
      ))}
    </ul>
  );
}

function List({ onPick }: { onPick?: () => void }) {
  let n = $state(0);
  const live = onPick !== undefined;
  const texts = $derived([`${n}`, `${n + 1}`]);
  return (
    <div>
      <button type="button" onClick={() => { n += 1; onPick?.(); }}>{n}</button>
      <Row live={live} texts={texts} />
    </div>
  );
}

export const A = () => <List onPick={() => console.log("a")} />;
export const B = () => <List />;
```

## Expected

It compiles. Whether a handler is given is known in the build and never changes, so `live` is a fixed prop of each `Row`. With `live={mode !== undefined}`, where `mode` is a text, it compiles.

## What happened

`SS1900 A text binding whose type is not string or number is not supported.`, at `live ? … : …`. One use anywhere in the site that gives the handler refuses the component for all. Without `A` it compiles. Without the condition inside the list it compiles too.

The message leads away from the cause: it does not say that `live` is taken for a value that follows state, nor why, and its fix, `String(live ? <button> … : <span> …)`, would print an object.

The same cause has a second face. `const chosen = $derived(onSelect !== undefined ? selected : own)` is right, and a value derived from it cannot be handed to a child: `SS1900 State that reaches the prop days by a way the compiler does not follow`. With a fixed boolean in place of `onSelect !== undefined` it compiles.

## Blocks

`onSelect` on `Calendar`, in every use: a calendar that is given it shows what the page selected, as in day-picker. That is `calendar-demo`, `calendar-range`, `calendar-presets` and every date picker.

`onDayClick` on `Calendar`: days are buttons when a day can be picked, and plain text otherwise. Cases `ModifiersCustom` and `ModifiersToday` of day-picker, and `CustomSingle`, `CustomMultiple` and `CustomWeek`.

In 0.7.0: no longer for the smallest code. Both faces compile and show the right output. The report stays until `Calendar` is built with `onSelect`.
