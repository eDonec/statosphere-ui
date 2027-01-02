# WebKit moves an anchored popup over its trigger when the popup around the trigger stands at a fallback

A fault of WebKit 27.2, not of StatoSphere. Severity: middle, a submenu covers the item that opened it. Answered in our script.

## Steps

1. Open `/nested-places/Context/` of the test site in a window of 360 by 420 pixels and press the right button at 180, 210. The menu has room neither to the right nor below and stands at a fallback.
2. Press "More". Its submenu has no room beside and below, and room above.

## Expected

The submenu opens above "More" and stays there, as in Chromium and Firefox.

## What happened

It opens above. In the next frames, while its opening animation runs, WebKit chooses again and puts it at the lower edge of the window, over "More". In the demo of the Context Menu it ended there in 7 of 8 openings with nothing in the page that reads a style or a box. Values of the wrong place are those of the right one turned by another entry of the list: `span-x-end top` becomes `span-x-start bottom`, and the margins change sides.

What makes the difference, each tried 6 to 8 times on the same page:

- The menu around it pinned with `left` and `top`, or its place written down without `position-try-fallbacks`: always right.
- No animation on the submenu: right. Any animation, one of `opacity` alone too: wrong.
- `showPopover()` in place of a click: wrong, so it is not the script.

A page with two bare popovers did not show it so far, so there is no report to WebKit yet.

## The answer

`src/behaviours/hold.ts`: while a popup is open whose trigger is in another open popup, the outer one keeps the place that it has, written in its `style` without fallbacks. In WebKit only. When the inner one closes the outer one chooses for itself again.
