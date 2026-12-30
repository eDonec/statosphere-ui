# The first press on a part whose script is on its way does nothing

Open in the local build 456d2973b of 0.10.0: the probe still loses the click and the key.

Severity: high. StatoSphere 0.9.0 (`release/0.9.0`, cc0418547). A person presses a button that is there to see, or a key on a trigger that has the focus, and nothing happens, then or later. The guide says that a press before the script "is lost" and to write no `load` on what is pressed first. It does not speak of keys. `SPEC.md` has the click among its open questions and decides against a replay for `"interact"`.

## A click

```tsx src/components/press.tsx
export function Press() {
  let count = $state(0);
  return <button type="button" onClick={() => (count += 1)}>{count}</button>;
}
```

```tsx src/pages/index.tsx
import { Press } from "../components/press";

export default () => (
  <main>
    <div style="height: 3000px">Above</div>
    <Press load="visible" />
    <div style="height: 3000px">Below</div>
  </main>
);
```

A jump to the button, by a link, the End key or a search in the page, and a click on it at once.

## A key

```tsx src/components/menu.tsx
import menu from "./menu.client";

export const Menu = () => (
  <>
    <button type="button" id="open" popovertarget="list" aria-haspopup="menu">Actions</button>
    <div id="list" popover="auto" role="menu" use={menu.with({ trigger: "open" })} load={{ interact: "open" }}>
      <button type="button" role="menuitem">Copy</button>
      <button type="button" role="menuitem">Paste</button>
    </div>
  </>
);
```

```ts src/components/menu.client.ts
export default (list: HTMLElement, props: { trigger: string }) => {
  const trigger = document.getElementById(props.trigger)!;
  const items = [...list.querySelectorAll<HTMLElement>("[role=menuitem]")];
  const key = (event: KeyboardEvent) => {
    const wanted = event.key === "ArrowDown" ? items[0] : items.find((item) => item.textContent!.toLowerCase().startsWith(event.key));
    if (!wanted) return;
    event.preventDefault();
    list.showPopover();
    wanted.focus();
  };
  const toggled = (event: Event) => {
    if ((event as ToggleEvent).newState === "open" && !list.contains(document.activeElement)) items[0]!.focus();
  };
  trigger.addEventListener("keydown", key);
  list.addEventListener("toggle", toggled);
  if (list.matches(":popover-open")) items[0]!.focus();
  return () => {
    trigger.removeEventListener("keydown", key);
    list.removeEventListener("toggle", toggled);
  };
};
```

The focus comes to the button by the keyboard, and the key follows at once.

## Expected

The press counts once the script is there, or the page never offers a control that does not work yet.

## What happened

Every file 150 ms late, five runs of each in Playwright's Chromium, Firefox and WebKit. The number is of presses that did what the same press does later.

| Click on a button | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| no `load`, after a jump | 5 | 5 | 5 |
| `load="visible"`, after a jump | 0 | 1 | 0 |
| `load="visible"`, reached with the wheel | 5 | 5 | 5 |
| a behaviour with `load="visible"`, after a jump | 0 | 0 | 0 |
| a checkbox with `load="visible"`, after a jump | 5 | 5 | 5 |
| `load="interact"`, after a jump or with the wheel | 0 | 0 | 0 |
| `load="eager"` in a component with `load="visible"` | 5 | 5 | 5 |

- The 200 px of `visibleMargin` are enough for a wheel and not for a jump.
- With `"interact"` the click was lost as well when the button had been in view for 2.5 s: the pointer that comes to click is what starts the fetch.
- A checkbox keeps its tick, because the browser sets it and the script reads it.
- Without any `load`, a click in the first moments of the page, before its first script, is lost too: 0, 2 and 0 of 5. That is so for every page whose HTML comes before its script.

| Key on the trigger, right after the focus | In all three engines |
| --- | --- |
| Enter, Space | 5 of 5, with the test for `:popover-open` that the guide shows. Without it the list opens and the focus stays on the button |
| ArrowDown, a letter | 0 of 5. Nothing opens |

All of them work without `load`.

## What it costs us

- `CodeBlockCopyButton` has `load="visible"` in the library, so every site that uses it is concerned.
- The popups cannot take `load={{ interact: id }}`: the arrow keys are how a menu and a select are opened by keyboard.
- `/create/` of the site with it on three dialogs: 7 KB less script at the start, and a dialog that opens after 20 ms but works after 1.3 s at 150 ms latency and 200 KB/s, in place of 50 ms.

## What would do

A press that the browser has done nothing with can be kept without the risk of doing it twice: a click on a `<button type="button">` that has no `popovertarget` and no `command`, and a key other than Enter, Space, Tab and Escape on a button. The entry keeps the last one for a root that is being fetched, and sends it once that root has started. A link, a submit button, a checkbox or a field is left alone, since the browser has answered already.

If that is not wanted, one more sentence in the guide helps: "This holds for keys too: an arrow key or a letter on the button of a late popup does nothing until its script has come, while Enter and Space open it."
