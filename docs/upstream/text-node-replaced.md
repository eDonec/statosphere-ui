# A text binding replaces its text node, and Safari then loses the click

Severity: low since `statosphere` 0.8.2, which closes it for texts in rows and texts that follow a prop: every day of `Calendar` takes one click again. A single text that follows the state of its own component, as below, still loses the click in WebKit when the press itself changes that state; the fix is eDonec/statosphere#46. The rest of this report describes 0.8.1 and earlier.

## Smallest code

```tsx
export function Pick() {
  let down = $state(false);
  let clicks = $state(0);
  const label = $derived({ text: down ? "Pick" : "Pick" });
  return (
    <div>
      <button type="button" onMouseDown={() => (down = !down)} onClick={() => (clicks += 1)}>{label.text}</button>
      <output>{clicks}</output>
    </div>
  );
}
```

## Expected

A click counts 1 in every browser.

## What happened

Chromium counts 1. WebKit (Playwright's, Safari's engine) counts 0. The binding writes the text of the button again although it is the same, by replacing the text node. WebKit sends no `click` when the node under the pointer at `mousedown` has left the page before `mouseup`.

Two things would each cure it: write only what changed, or write `data` of the text node that is there. The first also spares work: a move of the focus in a calendar writes 6 attributes and a text for each of 42 days, with the values they already have.

Replacing the node also wakes `:has()`, which a change of `data` does not: Chromium restyles each ancestor that a rule `X:has(…) Y` was tried on, with all of its Y. A counter beside a field, written at each key, restyled 953 elements of `/docs/forms/state/` and took 0.1 s. Our styles now keep such ancestors small, so it is 11 elements, but a site with `group-has-*` on its body meets it again. Seen with 0.7.0.

## What a person sees

Measured in Playwright's WebKit with a real press of the mouse, on the case `calendar/Single`, with 25 November 2024 as today. Not tried in Safari itself, nor by touch.

| Step | Selected after it |
| --- | --- |
| Click 12 | nothing |
| Click 12 again | 12 |
| Click 12 a third time | nothing, as it should |
| Click 14 | nothing |
| Click 14 again | 14 |
| Click 25, today | 14 |
| Click 25 again | 25 |
| Enter on 6 | 6 |

It is the same with the button held for 90 ms, and in a calendar whose selection is state of the page (`calendar-controlled/SingleControlled`). The 33 tests of `calendar-controlled.test.ts` all pass in WebKit when `click` is dispatched without the press. With the press, 21 of them fail.

## Blocks

Every click on a day of `Calendar` in Safari: the focus moves at `mousedown`, and the days follow the focus. It concerns any list whose items are computed together and react to focus or a press.

Still in 0.8.1: a click in WebKit counts 0.
