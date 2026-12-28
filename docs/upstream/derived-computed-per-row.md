# A `$derived` is computed again for every row and attribute that reads it

Severity: high. `statosphere` 0.4.0. The result is right, the cost is not.

## Smallest code

```tsx
const month = (first: string, chosen: string) =>
  Array.from({ length: 42 }, (_, i) => ({ text: `${first} ${i}`, on: chosen === `${i}` }));

export function Calendar() {
  let first = $state("June");
  let chosen = $state("3");
  const days = $derived(month(first, chosen));

  return (
    <div onClick={(event) => (chosen = (event.target as Element).id)}>
      <button type="button" onClick={() => (first = "July")}>Next</button>
      {[...Array(42).keys()].map((i) => (
        <button type="button" id={`${i}`} aria-label={days[i]!.text} aria-pressed={days[i]!.on} data-on={days[i]!.on || undefined}>
          {days[i]!.text}
        </button>
      ))}
    </div>
  );
}
```

## Expected

`month` runs once for each flush in which `first` or `chosen` changed, as the guide suggests where it puts `$derived` in the place of `useMemo`.

## What happened

`explain` shows that `days` is a plain function, `const $d_days = () => month(first, chosen)`, and that each binding of each row calls it. `month` runs 42 × 6 times for one click, 252 lists of 42 objects. `data-on` alone calls it up to four times.

A derived value that several bindings read should be kept for the length of a flush, at least when its expression is not a trivial read. An attribute whose value is read more than once in the generated code should put it in a local first.

A second form of the same need: a row cannot name its item. `const day = days[i]!;` at the top of the callback of `.map()` is `SS1900`, and so is `<Day day={days[i]!} />`. Both would be the natural way to write this.

## Blocks

`calendar`: with formatting and matching a click costs hundreds of milliseconds instead of one. Every fixed grid whose cells follow state.
