import { Bar, BarChart, Line, LineChart } from "@statosphere/ui/charts";
import { type ChartConfig, ChartContainer, ChartLegend, ChartLegendContent } from "@statosphere/ui/chart";

const rows = [
  { month: "January", desktop: 186, mobile: 80, name: "Not a label", fill: "rgb(0, 255, 0)" },
  { month: "February", desktop: 305, mobile: 200, name: "Not a label", fill: "rgb(0, 255, 0)" },
];

const Star = () => <svg data-testid="star" viewBox="0 0 4 4" />;

const config = {
  desktop: { label: "Desktop", color: "rgb(255, 0, 0)" },
  mobile: { label: "Mobile", color: "rgb(0, 0, 255)", icon: Star },
} satisfies ChartConfig;

const Chart = () => (
  <BarChart data={rows}>
    <Bar dataKey="desktop" fill="var(--color-desktop)" />
  </BarChart>
);

export const Sizes = () => (
  <div class="w-[640px]">
    <ChartContainer id="usual" config={config}><Chart /></ChartContainer>
    <ChartContainer id="fixed" config={config} class="aspect-auto h-[200px] w-[410px]"><Chart /></ChartContainer>
    <div class="h-[300px] w-[400px]">
      <ChartContainer id="half" config={config} class="aspect-auto h-1/2 w-1/2"><Chart /></ChartContainer>
    </div>
    <ChartContainer id="square" config={config} class="mx-auto aspect-square max-h-[250px]"><Chart /></ChartContainer>
    <ChartContainer id="least" config={config} class="aspect-auto h-10 min-h-[120px] w-10 min-w-[200px]"><Chart /></ChartContainer>
    <div class="flex h-[180px]">
      <div class="w-[140px] shrink-0" />
      <ChartContainer id="flex" config={config} class="aspect-auto h-full min-w-0 flex-1"><Chart /></ChartContainer>
    </div>
    <div class="grid grid-cols-2">
      <ChartContainer id="grid" config={config}><Chart /></ChartContainer>
    </div>
  </div>
);

export const Attributes = () => (
  <div>
    <ChartContainer id="given" config={config} class="h-[200px] w-[410px]" style={{ opacity: "0.5" }} data-testid="given"><Chart /></ChartContainer>
    <ChartContainer config={config} class="h-[200px] w-[410px]" data-testid="bare"><Chart /></ChartContainer>
  </div>
);

export function Resizing() {
  let narrow = $state(false);
  return (
    <div>
      <button type="button" onClick={() => (narrow = true)}>Narrow</button>
      <div style={{ width: narrow ? "300px" : "600px" }}>
        <ChartContainer id="resizing" config={config}><Chart /></ChartContainer>
      </div>
    </div>
  );
}

export const Legends = () => (
  <div>
    <ChartContainer id="below" config={config} class="h-[200px] w-[410px]">
      <BarChart data={rows}>
        <ChartLegend content={<ChartLegendContent />} />
        <Bar dataKey="mobile" fill="var(--color-mobile)" />
        <Bar dataKey="desktop" fill="var(--color-desktop)" />
      </BarChart>
    </ChartContainer>
    <ChartContainer id="above" config={config} class="h-[200px] w-[410px]">
      <LineChart data={rows}>
        <ChartLegend verticalAlign="top" class="-translate-y-px" content={<ChartLegendContent class="flex-wrap" hideIcon />} />
        <Line dataKey="mobile" stroke="var(--color-mobile)" />
        <Line dataKey="desktop" stroke="var(--color-desktop)" />
      </LineChart>
    </ChartContainer>
    <ChartContainer id="none" config={config} class="h-[200px] w-[410px]"><Chart /></ChartContainer>
    <ChartContainer id="custom" config={config} class="h-[200px] w-[410px]">
      <BarChart data={rows}>
        <ChartLegend content={<p>Our own legend</p>} />
        <Bar dataKey="desktop" fill="var(--color-desktop)" />
      </BarChart>
    </ChartContainer>
    <ChartContainer id="absent" config={{ absent: { label: "Absent", color: "rgb(9, 9, 9)" } }} class="h-[200px] w-[410px]">
      <BarChart data={rows}>
        <ChartLegend content={<ChartLegendContent />} />
        <Bar dataKey="absent" fill="var(--color-absent)" />
      </BarChart>
    </ChartContainer>
  </div>
);
