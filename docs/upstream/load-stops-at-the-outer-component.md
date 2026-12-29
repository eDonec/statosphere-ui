# `load` on a component leaves the components inside it, and its own code, in the first script

Severity: high for size. `statosphere` 0.6.0.

## Smallest code

```tsx
function Day({ day, onPick }: { day: number; onPick?: (day: number) => void }) {
  let seen = $state(false);
  return (
    <button type="button" data-seen={seen} onPointerEnter={() => (seen = true)} onClick={() => onPick?.(day)}>
      {day}
    </button>
  );
}

function Month() {
  let picked = $state(1);
  return (
    <div>
      <Day day={1} onPick={(day) => (picked = day)} />
      <Day day={2} onPick={(day) => (picked = day)} />
      <output>{picked}</output>
    </div>
  );
}

export default () => (
  <main>
    <div style="height: 300vh">Far above</div>
    <Month load="visible" />
  </main>
);
```

## Expected

The page loads nothing at first. When `Month` comes near the screen, its script and that of `Day` arrive together.

## What happened

`Day` is imported by the first script, and the code of `Month` comes with it:

```text
import a from"/_stato/index_day-F6NGNXCU.js"; const L={crvr:"/_stato/index_month-Y5W4GMXI.js"}
431 chunk-CTM7CMMU.js    both components
 57 index_day.js         export{a as default}
 62 index_month.js       export{b as default}
```

Components of one module share a chunk, so what loads late is a file of 62 bytes that names what is already there. And `Day` starts before `Month`, so a click on it in between calls `e.$given?.onPick?.()` with nothing given, and is lost.

## What it costs

`/preview/preview-02/` is over the budget of 15360 B. This is what leaves with each group, measured by taking its entries out of the first script and leaving what others still import. The first number is gzip of all files joined, as the budget counts. The second is gzip of each file, as a browser fetches them.

| Group | Files | Joined | Each |
| --- | --- | --- | --- |
| The whole first script, without the inline part | 52 | 26082 | 36646 |
| Calendar, with its month, navigation and buttons | 6 | 7466 | 8394 |
| Select and Combobox | 4 | 5796 | 7745 |
| Switch, Checkbox, Radio and Toggle Group, Accordion | 11 | 2264 | 4434 |
| Slider | 1 | 2121 | 2570 |
| Menus | 5 | 2044 | 3456 |
| Sidebar | 2 | 1384 | 1968 |
| The four cards with state | 5 | 1179 | 1962 |
| Tabs | 5 | 1009 | 1944 |

`<Calendar load="visible">` stands six columns to the right of the first screen, and moves 0.9 KB of its 8.4.

Three more abilities would bring the page under the budget, or show its size as it is:

- **A popup that loads when its trigger is touched.** The behaviours of `Select` and `Combobox` sit on the list that opens. It is hidden, so `load="visible"` never fires on it and `"interact"` comes too late. Something like `load={{ interact: id }}`, which watches another element and replays the first click or key, would take 5.8 KB from the first script of every page with a select.
- **The first click on a late component is lost.** With `load="visible"` on Kitchen Island, Roller Shades and Notification Settings, three tests of `apps/www/test/blocks.test.ts` fail: each scrolls to the card and clicks before the script is there. After a pause of 1.5 s the same click works. The page keeps these cards in the first script for that reason. A replay of the click would let them go.
- **Many small files.** The first script is 52 requests, 21 of them for files under 210 B that only name an export of another. The budget compresses all of them as one file and says 26 KB, while a browser fetches 37.

## Blocks

The budget `pageJs` on `/preview/preview-02/`. Every page that has a calendar, a date picker or a select below its first screen pays for it at once.

Still in 0.8.1: the first script is the chunk of 431 bytes with both components, and `Day` starts from it.

The toasts show it on every page of the site: the root layout has `<Toaster load="idle" />`, and the `ToastIcon` in its rows is imported by the first script, with the code of the toasts behind it. The two chunks that came with it on `/create/` are 5.4 KB with gzip. In the trial site, `/create/` loaded 21462 B at once before the layout had the toasters and 27640 B after.
