# Firefox puts an anchored popup at the wrong end when its parent has another direction than the page

Not a fault of StatoSphere but of Firefox, seen in the version of Playwright 1.66. Severity: medium.

## Code

```html
<html>
  <span style="position: fixed; left: 1000px; top: 200px; width: 10px; height: 10px; anchor-name: --a"></span>
  <div dir="rtl">
    <div id="popup" popover="manual" style="inset: auto; margin: 0; width: 160px; position: fixed; position-anchor: --a; position-area: left span-bottom">…</div>
  </div>
</html>
```

## Expected

The right edge of the popup is at 1000, as in Chromium and WebKit.

## What happened

Its left edge is at 0. Every alignment is off by the width of the area less the width of the popup, `justify-self`, `self-*` and auto margins included, in a `position-area` and between two insets. The direction of the parent decides, not that of the popup. With `<html dir="rtl">` it is right.

`right: anchor(left)` with `left: auto` is right, but the area is then the window and the popup can no longer shrink to the room that is left (`--fit` in `ui.css`).

## What it blocks

Nothing on a page with one direction. In Firefox, the popups of the right-to-left examples stand in the wrong place, because the page around them runs from left to right. Red there: two tests of `context-menu.test.ts`, "inline sides follow the direction" and "the start is on the right from right to left".
