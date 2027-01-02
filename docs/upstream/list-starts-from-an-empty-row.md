# A page throws because its list has an empty row template

Open in the local build 612ddb422, closed in the local build 36ea952ce. Delete this report with the version that brings it.

Severity: high. One page breaks another one in the browser, and the build says nothing.

## Code

With the parts of this repository. It was not brought down to a site without them.

```text src/pages/index.tsx
import { ChartContainer } from "@statosphere/ui/chart";
import { Pie, PieChart, Sector } from "@statosphere/ui/charts";

const rows = [{ name: "a", value: 1 }, { name: "b", value: 2 }];

export default function Page() {
  let at = $state(0);
  return (
    <main>
      <button onClick={() => (at = 1)}>Next</button>
      <ChartContainer config={{}}>
        <PieChart><Pie data={rows} activeIndex={at} dataKey="value" nameKey="name" shape={(p) => <Sector {...p} />} /></PieChart>
      </ChartContainer>
    </main>
  );
}
```

```text src/pages/live.tsx
import { ChartContainer } from "@statosphere/ui/chart";
import { Pie, PieChart } from "@statosphere/ui/charts";

export default function Page() {
  let rows = $state([{ name: "a", value: 1 }, { name: "b", value: 2 }]);
  return (
    <main>
      <button onClick={() => (rows = [{ name: "c", value: 3 }])}>Change</button>
      <ChartContainer config={{}}>
        <PieChart data={rows}><Pie dataKey="value" nameKey="name" /></PieChart>
      </ChartContainer>
    </main>
  );
}
```

## Expected

The first page shows its pie, and "Next" raises the other slice.

## What happened

"Cannot read properties of null (reading 'cloneNode')" when the first page loads, and in a real site the pie has no slices. The page holds `<template data-t="…"></template>` with nothing in it, and the script of `Slices` in `src/charts/pie.tsx` copies the first child of that template when it starts. Without the second page, or without `shape`, there is no error. Any chart with changing rows does the same as the second page.

`packages/cli/test/look/chart.spec.ts` opens such a pie beside other changing charts.
