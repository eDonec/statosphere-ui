# A text with an element beside it is wrapped in a `<span>`

Severity: high. `statosphere` 0.4.0. The output is wrong, without a word.

## Smallest code

```tsx
export function Days({ noted = false }: { noted?: boolean }) {
  let first = $state(1);
  return (
    <div>
      <button type="button" onClick={() => (first += 1)}>Next</button>
      <em>{first}<small>static</small></em>
      <i>{first}{noted && <small>note</small>}</i>
      <b>{first}</b>
    </div>
  );
}
```

## Expected

`<em>1<small>static</small></em>`, `<i>1</i>` and `<b>1</b>`. The compiler adds attributes to the author's elements and nothing around their text.

## What happened

The first two are written as `<em><span data-r="…">1</span><small>static</small></em>` and `<i><span data-r="…">1</span></i>`. The second has no element beside it at all once `noted` is false, which the build knows. No topic of the guide that I searched (`state`, `styles`, `lists`) mentions the added element.

An element that the author did not write is hit by their CSS: `:only-child`, `:first-child`, `gap` of a flex box, and `>span`. shadcn's styles use `[&>span]` in many places, in the calendar `[&>span]:text-xs [&>span]:opacity-70` for the note under a day. All 42 numbers became smaller and paler when the source got a note beside them.

A comment node before the text, or the text node found by its place, would leave the page as written. If it has to stay, a warning and a line in the guide.

## Blocks

Notes under the days of `Calendar`: `calendar-custom-days` and day-picker's `CustomDayButton`.
