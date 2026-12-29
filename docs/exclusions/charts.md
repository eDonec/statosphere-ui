# Left out: charts

Charts are not part of this port (owner, 2026-12-29). shadcn/ui has them: <https://ui.shadcn.com/charts/area> and <https://ui.shadcn.com/docs/components/chart>.

- The `chart` component, its docs page and its examples.
- The 70 charts and the pages `/charts/*`.
- `chart-example` in the preview of `/create`.
- The chart section of the block `dashboard-01` and of the dashboard example, and the chart in the panel of a row.
- The tests of `recharts`.

Kept: the tokens `--chart-1` to `--chart-5`, since every theme has them, and the Chart Color of `/create`, which sets them and is part of a preset code.

What was built before is on the branch `charts`.

## Cards that held a chart

| Card | Without it |
| --- | --- |
| `/create`, first board: Traffic channels | The three totals under the text |
| Browser Share | The leading browser with its bar |
| Sleep Report | The four values |
| Visitors | The title and the change since last month |
| Analytics | A line in SVG, as shadcn draws it on its home page |
| `/create`, second board: Contribution History, Power Usage, Q2 Dividend Income | Bars of plain HTML, as shadcn draws them on its home page |
| Savings Progress | The amount, a `Progress` and the share of the goal |
| Stock Performance | The ticker field |
| Yearly Activity | One row with its badge |
| `/sera/`: Traffic Overview | Gone with its chart. Demographics has the whole row |
| Home page: Analytics, Contribution History, Power Usage, Q2 Dividend Income | As in shadcn, whose home page never used the chart component |
