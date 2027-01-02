# WebKit closes an open popover without an event when a dialog opens or the full screen begins

A fault of WebKit, not of StatoSphere, seen in the version of Playwright 1.66 (27.2). Severity: high for a menu with an item that opens a dialog. Answered in our script.

## Code

```html
<button popovertarget="menu">Open</button>
<div id="menu" popover><button onclick="box.showModal()">Item</button></div>
<dialog id="box"><button>Inside</button></dialog>
<script>
  for (const type of ["beforetoggle", "toggle"]) menu.addEventListener(type, ({ newState }) => console.log(type, newState));
</script>
```

Open the menu and press its item.

## Expected

`beforetoggle closed`, then `toggle closed`, as in Chromium and Firefox.

## What happened

The popover closes, and neither event arrives. `show()`, `command="show-modal"` and `requestFullscreen()` do the same. A popover inside the one that closes does get both, and so does a popover that closes because another one opens. The `beforetoggle` of the dialog itself arrives.

A script that learns of the closing only by these events goes on as if the menu were open: it kept the page locked, left `aria-expanded="true"` on the trigger and swallowed every press in the dialog.

## The answer

`noticeSilentClosing` in `packages/ui/src/behaviours/while-open.ts`. An open popup hides itself at the `beforetoggle` of a dialog, before the engine does, so that the events come in every engine and in the usual order. It stays open when the dialog is inside it, or inside a popup that was opened from it, and when the page refuses the dialog. No dialog announces the full screen: at `fullscreenchange`, and at the next press or key whatever the cause was, a popup that is no longer `:popover-open` sends itself the two events.
