# Charts: status

Paused on 2026-12-28, before any component was written: charts are done after everything else.

## What works

Nothing that can be used. There is no engine, no component, no test and no example yet. This file is the only thing on the branch.

## Half done

Both are in `.tmp/` of the worktree, which git ignores. They are cheap to make again.

| Folder | State |
| --- | --- |
| `.tmp/site` | A new site from `create-stato-site` (`statosphere` 0.4.0, Tailwind). Untouched, meant for the experiments below |
| `.tmp/ref` | React 19, recharts 3.8.0, esbuild, Tailwind and Playwright installed. `entry.mjs` writes `entry.jsx`, which mounts one original chart by `?c=<name>`. `build.mjs` bundles it and does **not** build yet: see the first next step |

## What the originals use

Read from the 70 charts, `bases/base` and the docs examples.

- Charts: Area, Bar, Line, Pie, Radar, RadialBar. No Scatter, Composed, Brush or reference line.
- Parts: CartesianGrid, XAxis, YAxis, Area, Bar, Line, Pie, Radar, RadialBar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, LabelList, Label, Cell, and the shapes Rectangle, Sector and Dot.
- Props beyond the obvious: `stackOffset="expand"`, `layout="vertical"`, `minTickGap`, `reversed`, `hide`, `tickCount`, `barSize`, `maxBarSize`, `shape`, `activeDot`, `defaultIndex`, `polarRadius`, `gridType`, `cornerRadius`, `background`, `startAngle`, `endAngle`.
- Blocks to cover besides `dashboard-01`: `preview` and `preview-02` of `bases/base/blocks`, 11 cards.

## Design intended, not proved

None of this has been compiled. Each row needs a small experiment first.

| Question | Intention |
| --- | --- |
| How a chart knows its parts | A build context holds a registry. Each part adds its props to it and renders nothing. A plot component after `{children}` reads the registry and draws. Bar, Line and Pie do the same for LabelList, Cell and Label |
| Scaling without script | Lines and areas in an SVG with a stretched `viewBox` and strokes that do not scale: linear, step, natural and monotone curves keep their shape when an axis is stretched. Dots, bars, ticks and text sit at percentages in a second SVG. Margins and axis sizes are fixed insets in pixels |
| Bars | Percentages with `calc()` and `round()`, since recharts floors bar sizes to pixels. Corners by `rx`, or by `clip-path` where they differ |
| Polar charts | A fixed design box, 250 by 250 unless `initialDimension` says otherwise, which scales as a whole. Exact at that size, text included in the scale below it |
| Tooltip | One pane rendered at build time. Every slot that changes holds one child for each data point, and one small behaviour shows the child of the active index and moves the pane. Formatters then run in the build, and all charts share one script |
| Data that changes | Only `data` follows state. The plot reads it in its JSX, so the compiler should make it live for that use alone. Client code cannot call `tickFormatter` or `formatter`, so such a chart puts formatted text in its rows and names it with `dataKey` |
| Series picker | Rows derived from the picked series, with a constant `dataKey`, and the colour in a custom property that follows state |
| Ticks that collide | recharts measures text and hides ticks, from the end backwards. Needs script where labels can collide, such as the 90 days of the interactive charts. An estimate at build time elsewhere |
| Class names | `chart-*` in place of `recharts-*` |

Facts of recharts 3.8.0 to match, from its source: the last tick shifts inwards when its text would leave the chart. Focus shows index 0 the first time, the left and right arrows move, Enter toggles, blur hides, and `accessibilityLayer` is on unless it is `false`.

## Next steps

1. Pull `main`, read `docs/conventions.md`, and use the Card, Select and Toggle Group that exist by then.
2. Make `.tmp/ref/build.mjs` build: send `@/styles/base-nova/ui/*` and `ui-rtl/*` to `registry/new-york-v4/ui/*`, `@/registry/bases/base/*` to `registry/new-york-v4/*`, and stub `@/components/language-selector`. Then save geometry and pictures of every original in light and dark.
3. Prove the registry, the plot that is live only when its data follows state, and lists of SVG elements made in the browser. Report what StatoSphere refuses in `docs/upstream/`. `client-rows-nested-list.md`, already reported by others, may matter here.
4. Write the engine test first, against the saved geometry and the tests of recharts.
5. Cartesian charts, then tooltip and keyboard, then polar charts, then live data.
6. The 70 charts, docs examples and blocks, with pictures compared by eye.
7. The tests of recharts by `docs/tests.md`: 273 files and about 3600 cases at `.reference/libs/recharts`, tag v3.8.0. Port those on the parts and props above under their original names. Exclude the others with a reason each.
8. Sizes against recharts with React left out, `DESIGN.md`, and `docs/exclusions/charts.md`.

## Upstream reports

None from this part. Nothing has been compiled yet.
