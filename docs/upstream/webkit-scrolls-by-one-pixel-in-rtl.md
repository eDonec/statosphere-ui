# WebKit leaves a box scrolled by one pixel after a transition of its width, right to left

A fault of WebKit 27.2, not of StatoSphere. Severity: low, the content of a box stands one pixel beside its place.

## Steps

```html
<!doctype html>
<html dir="rtl">
  <style>
    button { position: absolute; inset-inline-start: 0; box-sizing: border-box; width: 239px; height: 32px; padding: 8px 12px; border: 0; display: flex; gap: 8px; overflow: hidden; transition: width .2s linear, padding .2s linear }
    .small button { width: 32px; padding: 8px }
    i { width: 16px; height: 16px; flex: none; background: red }
    span { white-space: nowrap }
  </style>
  <button><i></i><span>text text text</span></button>
</html>
```

Add the class `small` to the body, wait half a second and read `scrollLeft` of the button. The page of the test had 16 such buttons with one to five words.

## Expected

`0`: nobody scrolled.

## What happened

| Engine | `dir="rtl"` | `dir="ltr"` |
| --- | --- | --- |
| WebKit 27.2 | a button with `-1` in 200 of 200 loads | 0 of 200 |
| Chromium 161 | 0 of 200 | 0 of 200 |
| Firefox 162 | 0 of 200 | 0 of 200 |

It stays until something scrolls the box.

## Where it shows

In the Sidebar that collapses to icons, right to left: the icon of a few menu buttons stands one pixel to the right, others on each load. The look suite found it in 7 of 40 comparisons of `maia > sidebar-rtl`; the buttons that differed were those with `scrollLeft` of `-1`, and no others.

## The answer

None in the components. The look suite sets this one pixel back in the buttons of `sidebar-rtl` before it compares, and nowhere else.
