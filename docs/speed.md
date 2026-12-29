# Speed of interaction

`bench/speed` measures how long an interaction takes in Chromium, ours against shadcn's. It needs a built site (`npm run build`) and, for the equal pages, a built bench site and the reference checkout.

## What one sample holds

- `shown`: from the input event to after the frame that first shows the result, in milliseconds. The probe looks after every frame, so a popup that appears two frames after the press is measured to that frame.
- `settled`: to the first frame from which the result no longer moves and no finite animation runs.
- `event`: the duration of Event Timing for the same input, which the browser rounds to 8 ms and reports from 16 ms.
- `split`: main-thread time between the input and that frame as script, style, layout, paint and other, the part of style and layout that script forced, the elements restyled, the layouts, the forced layouts, and the time to the next drawn frame.

The first use after a load and later uses are kept apart. A load measures the first use at one processor rate and later uses at each rate of `--cpu`.

## Commands

Run them from the root of the repository.

| Command | Does |
| --- | --- |
| `node bench/speed/run.ts ours` | Every scenario on `apps/www/dist`, written to `bench/speed/results/ours.json` |
| `node bench/speed/run.ts shadcn` | The same on ui.shadcn.com, under `docs/components/base/` |
| `node bench/speed/pairs.ts [page ...]` | Builds the pages of `bench/site` with shadcn's components and React into `bench/speed/dist` |
| `node bench/speed/run.ts pair-ours`, `pair-shadcn` | The scenarios on `bench/site/dist` and on those pages |
| `node bench/speed/site.ts ours`, `shadcn` | A link of the sidebar until the next page shows, back, and scrolling a long page |
| `node bench/speed/table.ts ours shadcn [shown]` | One table sorted by how much slower ours is, also as a file beside the results |

Options of `run.ts`: `--only dialog,select`, `--loads 8`, `--later 2`, `--cpu 1,4`, `--folder <built site>`, `--as <name of the result>`, `--seconds 190`. A run stops starting scenarios after `--seconds` and the next run goes on where it stopped, because a result that holds a scenario is not measured again.

Options of `site.ts`: `--loads 10`, `--cpu 1`, `--folder`, `--as`, `--part nav` to leave the scrolling out, and `--channel chromium`. Without a channel the script runs Playwright's headless shell, which cannot restore a page from the back-forward cache, so there "back" loads the page again. With `--channel chromium` it runs the full Chromium without a window and leaves that cache on, as a visitor's browser has it; at normal speed it opens no DevTools session of its own. The result holds for every back whether the page came from the cache.

## A new scenario

`bench/speed/scenarios.ts` holds the list. A popup is `popup("dialog")`, which presses the first visible `[data-slot=dialog-trigger]` in a preview and closes with Escape. Where the two docs sites mark the trigger differently, `label` names the button by its text, as in `popup("dialog", { label: "Open Dialog" })`; the pages of `bench/site` keep the selector. Anything else is `change(name, act, signature)`: the act, and a function as text that returns a string which differs once the result is there. `odd` gives a step another act for every second use, for a control that would not change on the same act twice.

## Times and counts

Milliseconds are only worth reading from a machine that does nothing else. Elements restyled, layouts and forced layouts do not depend on the load of the machine.

## One style file a site

A site loads one style file of the library, not several. Each style adds about 1,400 rules, about 230 KB unpacked, and the browser matches all of them whenever it restyles a page. Our own website loaded four and showed one. Since commit 9bb768af every page gets one stylesheet that all pages share and a small one with only the styles it shows; `docs/conventions.md`, "Styles of the website", says how.

These figures come from that change, not from this harness. All stylesheets of a first visit, gzip:

| Page | Before | After |
| --- | --- | --- |
| Docs | 107.2 KB | 77.3 KB |
| Home | 105.5 KB | 77.0 KB |
| Examples | 105.5 KB | 77.1 KB |
| Blocks | 107.0 KB | 78.8 KB |
| Create | 115.1 KB | 85.8 KB |

The number of elements restyled when a dialog opens is the same before and after, 1,039. What one restyle costs in time with fewer rules is not measured yet on a quiet machine.

## Results of 29 December 2026

Ours is the production build of commit 4f6982cc, served from localhost. shadcn's is its live site, ui.shadcn.com under `docs/components/base/`, over the network. A press on a loaded page needs no network on ours; on shadcn's a first use may fetch code. Chromium of Playwright without a window, 1400 by 1000, Windows 11 with 24 processors, processor at normal speed. All times are medians in milliseconds from the input event to after the frame that first shows the result.

Both pages are pressed with the same selector, which takes the first visible match inside a preview. In seven rows of this run that was not the same example. shadcn's first examples render the trigger as its `Button`, which carries `data-slot="button"`, so on its pages the selector first matched the last example, the right-to-left one: dialog, alert dialog, sheet, popover, hover card and tooltip compare our first example with shadcn's right-to-left example of the same component on the same page. The drawer row compares two different drawers and is not to be quoted: ours pressed "Open Left Drawer", because the first drawer example is not ported, and shadcn's pressed "Open Drawer". Every other row presses the same example. Runs after this one name the button of these seven rows by its label, so both sites press the same example. The pages differ in size: the elements restyled show how much of the page a press touches.

### Every row

One load a row: the first use, then six later uses. Closing is not in the table, because it was mended after this build.

| Row | Ours, first | Ours, later | shadcn, first | shadcn, later | Ours to shadcn, later | Elements restyled, ours | shadcn | Script ms, ours | shadcn |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| theme | 53 | 45 | 35 | 32 | 1.42 | 3094 | 2170 | 0.5 | 1.1 |
| search | 56 | 116 | 99 | 83 | 1.40 | 11078 | 12318 | 3.2 | 12 |
| dialog | 33 | 26 | 36 | 23 | 1.12 | 1617 | 1650 | 0.8 | 3.6 |
| sheet | 28 | 26 | 32 | 24 | 1.09 | 1552 | 1590 | 0.9 | 4.1 |
| alert-dialog | 27 | 26 | 31 | 25 | 1.03 | 1574 | 1781 | 0.7 | 4.2 |
| input | 4.8 | 11 | 12 | 13 | 0.85 | 1.0 | 1.0 | 0.5 | 0.6 |
| hover-card | 32 | 33 | 49 | 47 | 0.70 | 31 | 1655 | 0.6 | 3.2 |
| command | 9.6 | 14 | 26 | 25 | 0.56 | 109 | 2031 | 0.8 | 1.3 |
| tooltip | 12 | 20 | 40 | 38 | 0.54 | 29 | 1682 | 0.5 | 3.4 |
| collapsible | 17 | 17 | 25 | 32 | 0.53 | 41 | 2798 | 0.5 | 1.7 |
| combobox | 16 | 24 | 53 | 50 | 0.49 | 151 | 3283 | 1.4 | 7.1 |
| drawer | 39 | 29 | 102 | 61 | 0.47 | 1777 | 4961 | 0.7 | 6.2 |
| navigation-menu | none | 13 | none | 27 | 0.47 | 62 | 1929 | 0.7 | 4.7 |
| accordion | 12 | 11 | 27 | 25 | 0.45 | 19 | 1801 | 0.4 | 1.8 |
| context-menu | 16 | 20 | 64 | 48 | 0.42 | 106 | 4276 | 1.8 | 5.9 |
| select | 16 | 21 | 82 | 51 | 0.41 | 157 | 3986 | 2.1 | 4.9 |
| switch | 8.6 | 10 | 23 | 25 | 0.41 | 10 | 1592 | 0.3 | 1.2 |
| popover | 17 | 9.9 | 33 | 24 | 0.41 | 58 | 1658 | 0.9 | 4.3 |
| tabs | 6.6 | 15 | 47 | 44 | 0.33 | 44 | 3431 | 0.4 | 3.0 |
| carousel | 17 | 13 | 63 | 44 | 0.29 | 30 | 3710 | 0.4 | 1.7 |
| menubar | 25 | 19 | 86 | 69 | 0.27 | 80 | 5451 | 1.9 | 7.7 |
| checkbox | 8.5 | 10 | 28 | 38 | 0.26 | 13 | 2798 | 0.3 | 1.8 |
| dropdown-menu | 26 | 21 | 89 | 82 | 0.26 | 104 | 6376 | 1.4 | 6.7 |
| table-sort | 23 | 16 | 85 | 60 | 0.26 | 139 | 6982 | 1.1 | 3.3 |
| calendar-day | 12 | 20 | 104 | 81 | 0.24 | 32 | 5979 | 8.9 | 6.7 |
| toast | 15 | none | 29 | none | none | none | none | none | none |
| table-filter | none | none | 57 | 67 | none | none | 6933 | none | 3.9 |

- navigation-menu gave no time for the first use on either site, and toast none for later uses, because the first toast is still there.
- table-filter gave no time on ours: the row counted the rows of the table, and ours hides them. The row is mended since.
- calendar-month was left out: its row found no change on either site.
- search restyles 1,694 elements at its first opening on ours and about 11,000 at each later one.

### The first opening of the dialog

Fifteen loads on each site.

| | Median | 10th to 90th | Script | Style | Elements restyled |
| --- | --- | --- | --- | --- | --- |
| Ours | 29 | 28 to 31 | 1.2 | 24 | 1,656 |
| shadcn | 32 | 30 to 33 | 8.3 | 17 | 1,658 |

### Changing page and scrolling

Ten loads on each site, ours over HTTP/2 with gzip. Ours loads a new document; shadcn's changes the page in the same document. Scrolling is 2 s of wheel input on the combobox page.

| | Ours | 10th to 90th | shadcn | 10th to 90th |
| --- | --- | --- | --- | --- |
| A link of the sidebar until the next page shows | 72 | 69 to 78 | 63 | 59 to 72 |
| The same to first contentful paint | 84 | 78 to 90 | none, same document | |
| Back | 71 | 69 to 74 | 59 | 36 to 60 |
| Frames over 25 ms while scrolling | 0 | | 0 | |
| Longest frame while scrolling | 17 | | 17 | |

### Before and after

Before is commit 9a465259. Six later uses and five loads for the link.

| | Before | After |
| --- | --- | --- |
| Dialog, first opening | 236 | 29 |
| Dialog, later openings | 225 | 26 |
| Elements restyled by a dialog | 4,638 | 1,617 |
| Accordion, later uses | 42 | 11 |
| Elements restyled by an accordion | 698 | 19 |
| A link of the sidebar | 347 | 72 |
| Back | 349 | 71 |

### Processor four times slower

From the first run of that day, during which other programs were building, so these are less certain. One load, five later uses.

| Row | Ours, later | shadcn, later |
| --- | --- | --- |
| dialog | 192 | 130 |
| input | 16 | 15 |
| dropdown-menu | 151 | 363 |
| tooltip | 55 | 140 |
| select | 67 | 310 |

### What else ran

A sampler wrote the load of other programs every 2 s. It was a median of 2.3 of the 24 processors during the rows and 1.4 during the first openings and the page changes, of which about 1 is the virus scanner and the sampler itself. A build ran beside one block of shadcn's rows (accordion to carousel), a type check beside one of ours (input to search), and a Firefox beside the first openings on shadcn's site and both page-change parts.
