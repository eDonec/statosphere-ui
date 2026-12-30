# Firefox puts an anchored popup at the wrong end when its parent has another direction than the page

Open in the local build 456d2973b of 0.10.0: a fault of Firefox, not of StatoSphere. The CSS of this library answers it.

Not a fault of StatoSphere but of Firefox, seen in the version of Playwright 1.66. Severity: medium. Answered in our CSS.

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

## The answer

A wrapper with the direction of the page around the popup, and the direction of the popup written on itself: `anchoring` and `anchored` in `ui.css`. It is right in Chromium, Firefox and WebKit, in both mixes of direction, for every side and alignment, and keeps the flips and the shrinking.

`right: anchor(left)` with `left: auto` is right too, but the area is then the window and the popup can no longer shrink to the room that is left.
