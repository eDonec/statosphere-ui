# In WebKit the script of a page can run before its stylesheet is applied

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

`flex` comes from the stylesheet of the page. The code is cut down from the resizable panels and was not run in this form.

## Expected

`data-display="flex"` on every load. The build writes the `<link rel="stylesheet">` before the `<script type="module">`, and HTML lets a deferred script wait for the stylesheets before it.

## What happened

CI run 52490647199, Playwright's WebKit on Linux, page `resizable/Rems`, 4 workers: in 33 of 7200 loads the script found `display: block`, no `link.sheet` and an empty `document.styleSheets`, with `document.readyState` at `interactive`. None in Chromium. Whether Safari on a Mac does it was not tested.

A component that measures once keeps the wrong measure. `ResizablePanel` with `defaultSize="10rem"` stayed at 78px in place of 160px.

## What we did

The resizable panels take their sizes only when the group is `display: flex`. That is right for a stylesheet that comes late for any reason, so it stays. Other components are not covered by it.

## Possible fix

The entry waits for the `load` of a `<link rel="stylesheet">` in the head that has no `sheet` yet, before it starts the components. It costs a few bytes on every page with a script, so it is a decision of the framework.
