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

## A new scenario

`bench/speed/scenarios.ts` holds the list. A popup is `popup("dialog")`, which presses the first visible `[data-slot=dialog-trigger]` in a preview and closes with Escape. Anything else is `change(name, act, signature)`: the act, and a function as text that returns a string which differs once the result is there. `odd` gives a step another act for every second use, for a control that would not change on the same act twice.

## Times and counts

Milliseconds are only worth reading from a machine that does nothing else. Elements restyled, layouts and forced layouts do not depend on the load of the machine.
