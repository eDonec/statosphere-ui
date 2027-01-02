import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@statosphere/ui/chart";
import { Pie, PieChart, PolarAngleAxis, Radar, RadarChart, RadialBar, RadialBarChart } from "@statosphere/ui/charts";

const pages = [
  { name: "Page A", uv: 400, pv: 2400, amt: 2400 },
  { name: "Page B", uv: 300, pv: 4567, amt: 2400 },
  { name: "Page C", uv: 300, pv: 1398, amt: 2400 },
  { name: "Page D", uv: 200, pv: 9800, amt: 2400 },
  { name: "Page E", uv: 278, pv: 3908, amt: 2400 },
  { name: "Page F", uv: 189, pv: 4800, amt: 2400 },
];

const config = { uv: { label: "uv", color: "red" }, amt: { label: "amt", color: "blue" } } satisfies ChartConfig;

const Kinds = ({ from }: { from?: number }) => (
  <div class="flex">
    <ChartContainer config={config} class="size-[300px]">
      <PieChart>
        <Pie data={pages} dataKey="uv" nameKey="name" />
        <ChartTooltip defaultIndex={from} content={<ChartTooltipContent hideLabel />} />
      </PieChart>
    </ChartContainer>
    <ChartContainer config={config} class="size-[300px]">
      <RadarChart data={pages}>
        <Radar dataKey="uv" />
        <Radar dataKey="pv" name="My custom name" />
        <Radar dataKey="amt" />
        <PolarAngleAxis dataKey="name" />
        <ChartTooltip defaultIndex={from} content={<ChartTooltipContent />} />
      </RadarChart>
    </ChartContainer>
    <ChartContainer config={config} class="size-[300px]">
      <RadialBarChart data={pages}>
        <RadialBar dataKey="uv" />
        <RadialBar dataKey="pv" name="My custom name" />
        <RadialBar dataKey="amt" />
        <ChartTooltip defaultIndex={from} content={<ChartTooltipContent hideLabel />} />
      </RadialBarChart>
    </ChartContainer>
  </div>
);

export const Plain = () => <Kinds />;

export const Third = () => <Kinds from={3} />;

export const Beyond = () => <Kinds from={99} />;

export const Below = () => <Kinds from={-1} />;

export const OwnContent = () => (
  <div class="flex">
    <ChartContainer config={config} class="size-[300px]">
      <PieChart>
        <Pie data={pages} dataKey="uv" />
        <ChartTooltip content={<b>Own</b>} />
      </PieChart>
    </ChartContainer>
    <ChartContainer config={config} class="size-[300px]">
      <RadarChart data={pages}>
        <Radar dataKey="uv" activeDot={false} />
        <ChartTooltip cursor={false} content={<b>Own</b>} />
      </RadarChart>
    </ChartContainer>
    <ChartContainer config={config} class="size-[300px]">
      <RadialBarChart data={pages}>
        <RadialBar dataKey="uv" />
        <ChartTooltip cursor={false} content={<b>Own</b>} />
      </RadialBarChart>
    </ChartContainer>
  </div>
);
