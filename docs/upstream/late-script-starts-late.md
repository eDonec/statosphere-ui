# A component with `load="idle"` in a closed dialog cannot be ready for an early click

Open in the local build 456d2973b of 0.10.0: for `idle` where the browser has no `requestIdleCallback`. `load={{ interact: "<id>" }}` starts the script at the press on that control, which closes the case of the dialog.

Severity: medium, a lack. `statosphere` 0.6.0.

## Smallest code

```tsx
import { Store } from "../components/store";

function Form() {
  const text = $derived(Store.code);
  return <p>{text}</p>;
}

export default () => (
  <>
    <button type="button" command="show-modal" commandfor="code">Get Code</button>
    <dialog id="code">
      <Form load="idle" />
    </dialog>
  </>
);
```

`Form` shows state of a store that the address sets, so its HTML is wrong until its script runs.

## Expected

The script of what stands in a closed dialog leaves the first load, and a visitor who opens the dialog at once waits no longer than before.

## What happened

`/create/` of this site has its project form, preset form and navigation in closed dialogs. Tried: `load="idle"` on their components and on the swipe behaviour of the drawer, and dialogs that open once `data-enhanced` is on all of them. The time is from the start of the page's own script to the open, working dialog, for a click made at once, at 200 KB/s:

| | Now | With `load="idle"` |
| --- | --- | --- |
| Script at once, gzip | 21462 B | under the budget of 15360 B |
| Dialog, no added latency | about 50 ms | 710 ms |
| Dialog, 400 ms latency | about 50 ms | 2941 ms |

Without the wait the dialog opens at once, but shows the wrong command and has switches that do nothing. With `load="idle"` on the components only, and not on the drawer, the page loads 16722 B at once. With `load="visible"` on the drawer only, it loads 18187 B.

What stands in the way:

1. The late modules are fetched in a chain. The page has `modulepreload` for the chunks of the first load only, and the files of the project form are 5 imports deep.
2. A browser without `requestIdleCallback` starts them after a fixed 2 seconds.
3. Nothing can start them sooner. `visible` starts them when the dialog opens, which is too late, and the page cannot ask for them.

## What would do

- For a late component, `modulepreload` for its chunks when the page goes idle, so that there is one round trip.
- A shorter wait where there is no `requestIdleCallback`, such as one frame after `load`.
- `load="idle"` that also starts at once on the first hover, focus or press of a control whose `commandfor` names the dialog around it, or a function to start what stands in an element.

## Blocks

`/create/` and `/typeset/` stay over the budget `pageJs`.

Still in 0.7.0: the dialog opens after 725 ms with no added latency and 3064 ms with 400 ms, against about 45 ms without `load="idle"`.
