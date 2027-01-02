# The benchmark

Every component of StatoSphere UI against the same component of shadcn/ui: how much a visitor downloads (`results.json`), and how long an interaction takes until its result is there to see (`speed.json`). On the website it is called TMBB, the Trust Me Bro Benchmark. You do not have to: everything needed to run it again is in this folder.

## The two sides

| | StatoSphere UI | shadcn/ui |
| --- | --- | --- |
| Components | what our CLI's `init` (style nova) and `add` write into a new site | what shadcn's own CLI writes (style nova, Base UI), unchanged, in `shadcn/src/components/ui` |
| Build | `stato build` | Vite, React's production build, minified |
| Page | HTML from the build, scripts for the behaviours it uses | HTML rendered ahead by React, then hydrated |

The versions are in both result files. Those of shadcn's side are fixed by `shadcn/package-lock.json`, and `shadcn/taken.json` holds the day its CLI was run.

Both sides show the same example: shadcn's own from its documentation, and our port of it. A few texts of shadcn's examples were changed to ours, so that both pages say the same. The names and the pictures in them are those of `parity/cast.ts`.

What we changed on both sides, for the same conditions:

- The Geist font is left out, and the system's font is used.
- For the speed test the example stands between about 900 other elements, the same on both sides.

On shadcn's side, `next/link` and `next/image` are a plain link and a plain image, because the page is not a Next.js site.

## Sizes

`npm run bench -w bench` writes `results.json`. Each size is there minified, with gzip and with Brotli.

- **Script**: what the component's page loads, including the scripts written into the page and the data that the build writes there for them, on both sides. React and React DOM are left out on shadcn's side and stand on a line of their own, `react`.
- **Style**: what the component adds to the base stylesheet. The base is a line of its own, `base`.
- **HTML**: the document.
- **Page**: all of it together, with React and the base, as a visitor downloads it.

The numbers of single components cannot be added up, because components share code. `all` is one site with every component.

Two things are larger on our side. Our stylesheet is larger in total, and so is our HTML, because the content of a closed popup is already in the page, where shadcn's side creates it with script. Both are counted in the page.

`everything` is the stylesheet of a site that scans every component.

`package` is the whole stylesheet, base included, of a site that uses our npm package in place of the CLI, set up as its README says and built with `stato build`: with the dialog's example alone (`dialog`), and with every example (`all`). `full` is what a site gets that still has the `@source` line of version 0.1.1 and before: the styles of the whole package.

## Speed

`npm run speed -w bench` builds the pages, measures them and writes `speed.json`.

### What is timed

The time from the input until the first frame that shows the result is ready to paint. The clock starts at the timestamp the browser itself gives the input event. It stops inside that frame, after the browser has worked out styles and layout and just before it paints. Painting is not in the number.

"Shows the result" depends on the interaction:

- Something that opens is in the window, not hidden, and its opacity is above 0. An animation counts from its first visible frame, not from its end.
- Something that closes has begun to fade, has moved, or is gone.
- The first bar of a chart has another height. Recharts puts new elements in the place of the old bars, so the bar is looked up again in each frame, on both sides.
- A control has changed its colour, a list its number of entries, a field its text.

The same code, `src/speed/observer.ts`, watches both sides. A sample in which the result was there before the input, or did not come within 5 seconds, stops the run.

`from` in `speed.json` names the event that starts the clock. It is the same on both sides for each interaction. Lists and menus open when the button goes down, so their clock starts there; other presses count from the click, when it comes up. Every press is held for 50 ms, as a visitor's finger takes its time too.

### How it is measured

- Real input, sent through the DevTools protocol, in headless Chromium that draws with the graphics card, named in `conditions.browser.graphics`. Headless Chromium draws with the processor if nobody asks for the card, and then a blurred dialog takes two to three times as long to begin closing, on both sides. The run stops when the card is not used.
- One local server for each side, with the same code, headers and gzip.
- A new browser context for each page. One browser is used for one component.
- Before every input the page is at rest: for 50 ms there was no change in the document, no running animation that ends, no request under way and no pause of the main thread over 40 ms. On shadcn's side React has hydrated the page before the first one.
- The pointer is on its target before a press, and the page comes to rest again. Either library may use that time to prepare, as it could with a visitor's mouse.
- A random wait of 0 to 17 ms before each input, so that it does not always meet the same moment of a frame.
- Each page does its interactions twice: `first` in a fresh page, and `later` the second time.
- The order is ours, shadcn, shadcn, ours, then the reverse, so that a machine that slows down slows both.
- Everything is measured with the processor slowed down 4 times (`slowed`) and at full speed (`full`).
- When other programs use more than one core during a group of four pages, the whole group is measured again. The reason is never the result. `load` holds what other programs used, in cores: at the start, at the end and the highest of all groups kept. `load.repeated` counts the groups measured again.

### The verdict

The file holds the median and the 95th percentile of each side. `difference` is the difference between the medians, with its 99% interval from 10,000 bootstrap rounds. It is a `tie` when the interval contains 0 or the difference is below 1 ms. Otherwise we are `faster` or `slower`, and both are published. There are 188 comparisons, so at 99% one or two of them can be wrong by chance.

### Checking the clock

`npm run speed:verify -w bench` records a trace of the browser beside the benchmark, for six components that open something. It prints the benchmark's number, the moment the trace says that frame was handed on for display, and the first picture in which the place of the popup looks different. Run it after `npm run speed`, which builds the pages.

On 31 December 2026, right after the run for 0.1.2 and in the same conditions, 60 samples of the first opening on the slowed processor were traced. The frame was handed on 1.2 to 4.9 ms after the benchmark's number on our side (2.4 in the middle), and 1.0 to 3.9 ms on shadcn's (2.2). An earlier check, drawn by the processor, gave 0.4 to 6.2 ms.

The picture of a dialog or a sheet comes later than the number on both sides, because they fade or slide in and the first frames are faint or at the edge.

An earlier version marked the end of the frame with a message. Chromium delivered that up to 100 ms late, and on the select more often on shadcn's side, so it made us look better than we are. No number from it was published.

### With and without the graphics card

A comparison of 31 December 2026, on the slowed processor: medians in milliseconds of 8 pages a side, ours / shadcn's. The machine was busy, so read it for what the card changes and not for who is faster.

| | Drawn by the processor | Drawn by the card |
| --- | --- | --- |
| Dialog, first opening | 50 / 83 | 45 / 86 |
| Dialog, later closing | 84 / 94 | 38 / 25 |
| Sheet, first opening | 53 / 104 | 57 / 125 |
| Sheet, later closing | 113 / 101 | 49 / 34 |
| Dropdown menu, first opening | 69 / 141 | 61 / 141 |
| Dropdown menu, later closing | 41 / 32 | 39 / 31 |
| Select, first opening | 24 / 94 | 23 / 94 |

Without the card, the blurred background behind a dialog or a sheet takes most of the time of closing it, and hides the difference between the two sides.

### What is not covered

- Loading and hydration. The clock runs only on a page that is ready.
- Painting, and the smoothness of an animation after its first visible frame.
- Touch, other browsers, and real phones. A slowed desktop processor is not a phone.
- Components that do not react to a visitor, or leave the work to the browser. `speed.json` gives the reason for each.

## The script of the website

`www.json` holds the script of all pages of this website. The files that a page loads and the scripts written into the page have a limit each, so that nothing can move from one to the other unseen, and pages with a chart have limits of their own.

## Running it

```sh
npm ci
npm ci --prefix bench/shadcn --ignore-scripts
npx playwright install chromium
npm run bench -w bench
npm run speed -w bench
```

The whole speed run takes about an hour and a half and needs Linux, because it reads the load from `/proc`. Close everything else: it waits while other programs use more than half a core. Each component is saved in `.tmp/speed-raw` as soon as it is measured.

| | |
| --- | --- |
| `npm run speed -w bench -- dialog select` | only these components, printed and not written to `speed.json` |
| `--samples 40` | pages on each side at each speed; an even number, 26 if left out |
| `--try` | do not wait for a quiet machine, and write no `speed.json` |
| `--software` | draw with the processor, for a machine without a graphics card; `speed.json` says so |
| `--built` | use the pages of the last run |
| `--resume` | keep what was already measured on this machine with the same pages, versions and browser |

`npm test -w bench` needs no browser. It measures the sizes again, fails when one of ours is no longer smaller, and checks that `speed.json` is whole and was made with the same versions as `results.json`.
