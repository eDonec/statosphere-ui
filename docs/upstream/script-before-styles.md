# In WebKit the script of a page can run before its stylesheet is applied

Open in the local build 456d2973b of 0.10.0: nothing in the guide or the build guards against it. `late-styles.test.ts` holds what this library does.

Severity: medium. `statosphere` 0.8.0. The cause is the browser; the framework could guard every site against it.

## Smallest code

```tsx
export function Box() {
  const root = $ref<HTMLDivElement>();
  $effect(() => {
    root.dataset.display = getComputedStyle(root).display;
  });
  return <div ref={root} class="flex" />;
}
```

`flex` comes from the stylesheet of the page. It is cut down from the resizable panels and was run in this form, alone on its page.

## Expected

`data-display="flex"` on every load. The build writes the `<link rel="stylesheet">` before the `<script type="module">`, and HTML lets a deferred script wait for the stylesheets before it.

## What happened

CI run 52499022921, this code, Playwright on Linux, 7200 loads in each engine:

| Engine | Loads in which `data-display` is `block` |
| --- | --- |
| WebKit | 877 (12%) |
| Chromium | 0 |
| Firefox | 0 |

In a larger page it is rarer. CI run 52490647199, Playwright's WebKit on Linux, page `resizable/Rems`, 4 workers: in 33 of 7200 loads the script found `display: block`, no `link.sheet` and an empty `document.styleSheets`, with `document.readyState` at `interactive`. None in Chromium. Whether Safari on a Mac does it was not tested.

A component that measures once keeps the wrong measure. `ResizablePanel` with `defaultSize="10rem"` stayed at 78px in place of 160px.

With the stylesheet held back on purpose, these went wrong too, in every engine: an open tooltip, hover card, popover, select and combobox, the preset item of a command list, a preset search in it, the slides of a carousel as wide as their page, and the distances between toasts shown at load.

## What we did

Each of these measures again when its size changes, and `late-styles.test.ts` holds it. That is right for a stylesheet that comes late for any reason, so it stays. A site author who measures in an `$effect` has no such help.

## Possible fix

The entry waits for the `load` of a `<link rel="stylesheet">` in the head that has no `sheet` yet, before it starts the components. It costs a few bytes on every page with a script, so it is a decision of the framework.
