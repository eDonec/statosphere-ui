# Firefox tells only `mouseleave` when a pointer leaves that was there before the page

A fault of Firefox, not of StatoSphere, seen in the version of Playwright 1.66 (162). Severity: low. Answered in our script.

## Steps

1. Let the pointer rest on a button and load the page again, with a script that asks for `button.matches(":hover")` as it starts.
2. Move the pointer away at once.

## Expected

`pointerout` and `pointerleave` on the button, then `mouseout` and `mouseleave`.

## What happened

`:hover` matches, so the script knows of the pointer. If the pointer leaves before Firefox has sent its first `pointerover`, which it does in the next 10 to 20 milliseconds, only `mouseleave` arrives on the button, and `pointermove` on what lies under the pointer now. A page on a busy machine gets there now and then: 20 times in 24 tests of the look suite with six of them at once.

A hover card or a tooltip with its delay under way then opened with no pointer on it.

## The answer

`hover.ts` looks at the next `pointermove` of the page after it has started under a pointer. `scroll-area.client.ts` listens to `mouseleave` too.
