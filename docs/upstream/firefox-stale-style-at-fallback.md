# Firefox keeps the style of an animation in `getComputedStyle` when a popup stands at a fallback

A fault of Firefox 162, not of StatoSphere. Severity: none for a reader, as the page is painted right. It concerns tests.

## Steps

```html
<style>
  @keyframes enter { from { opacity: 0; transform: scale(.9) } }
  #anchor { anchor-name: --a; position: fixed; left: 50px; top: 300px; width: 50px; height: 20px }
  #popup { position: fixed; margin: 0; inset: auto; width: 100px; height: 150px; background: red; position-anchor: --a; position-area: bottom span-right; position-try-fallbacks: flip-block }
  #popup:popover-open { animation: enter .1s }
</style>
<div id="anchor"></div>
<div id="popup" popover="manual"></div>
```

In a window of 400 by 400 pixels call `popup.showPopover()`, wait half a second and read `getComputedStyle(popup).opacity`.

## Expected

`1`, as in Chromium 161 and WebKit 27.2, and as in Firefox itself with the anchor at `top: 20px`, where no fallback is needed.

## What happened

`0`, and `transform` is `matrix(0.9, 0, 0, 0.9, 0, 0)`. `getAnimations()` is empty. The pixel in the middle of the popup is pure red, so it is painted with an opacity of 1. `animation: none` does not change the answer. Depending on the moment of the last layout another frame of the animation is kept.

## The answer

The look suite leaves `opacity` and `transform` out in Firefox for an open popup whose animation is over. Chromium and WebKit compare both.
