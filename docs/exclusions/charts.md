# What is left out of the charts

The charts are part of the port: `chart`, the parts of `packages/ui/src/charts`, the 70 charts of the gallery, and the charts in the block, the boards and Sera.

- **What shadcn/ui does not use of Recharts.** Scatter, funnel, sankey, treemap and sunburst charts, `Brush`, `ErrorBar`, `ReferenceLine`, `ReferenceArea`, `ZAxis`, charts that follow each other (`syncId`), event handlers on the parts of a chart, and the props that no chart of shadcn/ui names. `parity/tests/recharts` has the reason for each test of theirs.
- **A `dataKey` that follows state.** It is fixed when the site is built. The docs show the way round it.
- **The four cards of the home page** (Analytics, Contribution History, Power Usage, Q2 Dividend Income) are drawn by hand, as on the home page of shadcn/ui, which never used the chart component there.
