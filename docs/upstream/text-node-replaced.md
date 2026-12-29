# A text binding replaces its text node, and Safari then loses the click

Severity: high. `statosphere` 0.4.0. Wrong at run time, in WebKit only.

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

## Blocks

Every click on a day of `Calendar` in Safari: the focus moves at `mousedown`, and the days follow the focus. It concerns any list whose items are computed together and react to focus or a press.

Still in 0.7.0: a click in WebKit counts 0.
