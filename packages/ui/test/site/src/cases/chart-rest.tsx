import { Area, AreaChart, Bar, BarChart, LabelList, type LabelPosition, Line, LineChart, XAxis, YAxis } from "@statosphere/ui/charts";
import { type ChartConfig, ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent } from "@statosphere/ui/chart";

const rows = [
  { x: 100, y: 200 },
  { x: 120, y: 100 },
  { x: 170, y: 300 },
  { x: 140, y: 250 },
  { x: 150, y: 400 },
  { x: 110, y: 280 },
];
const signs = [
  { x: "a", y: 80 },
  { x: "b", y: -60 },
];
const places: LabelPosition[] = ["top", "bottom", "left", "right", "center", "insideTop", "insideBottom", "insideLeft", "insideRight"];
const names = ["10", "1000", "20", "40", "90", "A"].map((x) => ({ x, y: 1 }));
const long = ["100_000", "200_000", "300_000", "400_000", "500_000", "600_000"].map((x) => ({ x, y: 1 }));
const config = { y: { label: "Visitors", color: "var(--chart-1)" }, x: { label: "Guests", color: "var(--chart-2)" } } satisfies ChartConfig;

export const Labelled = () => (
  <main class="text-xs">
    <div data-testid="offset" style={{ width: "400px", height: "400px" }}>
      <BarChart margin={{ top: 20, right: 20, bottom: 20 }} data={rows}>
        <XAxis dataKey="x" />
        <YAxis />
        <Bar dataKey="y">
          <LabelList dataKey="x" offset={40} position="top" />
        </Bar>
      </BarChart>
    </div>
    {places.map((position) => (
      <div data-testid={position} style={{ width: "400px", height: "200px" }}>
        <BarChart data={signs}>
          <Bar dataKey="y">
            <LabelList position={position} offset={8} />
          </Bar>
        </BarChart>
      </div>
    ))}
  </main>
);

export const Intervals = () => (
  <main class="text-xs">
    <div data-testid="room" style={{ width: "300px", height: "80px" }}>
      <BarChart data={names} margin={{}}>
        <XAxis dataKey="x" />
      </BarChart>
    </div>
    <div data-testid="end" style={{ width: "240px", height: "80px" }}>
      <BarChart data={long} margin={{ left: 20, right: 20 }}>
        <XAxis dataKey="x" />
      </BarChart>
    </div>
    <div data-testid="both" style={{ width: "240px", height: "80px" }}>
      <BarChart data={long} margin={{ left: 20, right: 20 }}>
        <XAxis dataKey="x" interval="preserveStartEnd" />
      </BarChart>
    </div>
  </main>
);

export const Corners = () => (
  <main>
    <div data-testid="one" style={{ width: "300px", height: "200px" }}>
      <BarChart data={signs}>
        <Bar dataKey="y" radius={5} />
      </BarChart>
    </div>
    <div data-testid="four" style={{ width: "300px", height: "200px" }}>
      <BarChart data={signs}>
        <Bar dataKey="y" radius={[5, 10, 8, 15]} />
      </BarChart>
    </div>
  </main>
);

export const Kinds = () => (
  <main>
    <ChartContainer config={config} class="h-40 w-80">
      <AreaChart data={rows}>
        <XAxis dataKey="x" />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Area dataKey="y" stroke="var(--color-y)" fill="var(--color-y)" />
      </AreaChart>
    </ChartContainer>
    <ChartContainer config={config} class="h-40 w-80">
      <BarChart data={rows}>
        <XAxis dataKey="x" />
        <ChartTooltip content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar dataKey="y" fill="var(--color-y)" />
        <Bar dataKey="x" fill="var(--color-x)" />
      </BarChart>
    </ChartContainer>
    <ChartContainer config={config} class="h-40 w-80">
      <LineChart data={rows}>
        <XAxis dataKey="x" />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Line dataKey="y" stroke="var(--color-y)" />
      </LineChart>
    </ChartContainer>
  </main>
);

export const Follows = () => (
  <div data-testid="box" style={{ width: "400px", height: "200px" }}>
    <ChartContainer config={config} class="size-full">
      <BarChart data={rows} margin={{}}>
        <Bar dataKey="y" fill="var(--color-y)" />
      </BarChart>
    </ChartContainer>
  </div>
);

export function More() {
  let count = $state(2);
  const shown = $derived(rows.slice(0, count));
  return (
    <div>
      <button type="button" onClick={() => (count = 6)}>
        More
      </button>
      <ChartContainer config={config} class="h-40 w-80">
        <BarChart data={shown}>
          <XAxis dataKey="x" />
          <Bar dataKey="y" fill="var(--color-y)">
            <LabelList position="top" />
          </Bar>
        </BarChart>
      </ChartContainer>
    </div>
  );
}

export const Empty = () => (
  <ChartContainer config={config} class="h-40 w-80">
    <BarChart data={[]}>
      <XAxis dataKey="x" />
      <ChartTooltip content={<ChartTooltipContent />} />
      <Bar dataKey="y" fill="var(--color-y)" />
    </BarChart>
  </ChartContainer>
);
