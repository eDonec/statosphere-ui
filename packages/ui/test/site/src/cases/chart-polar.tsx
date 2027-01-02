import type { Children } from "statosphere";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@statosphere/ui/select";
import { type ChartConfig, ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent } from "@statosphere/ui/chart";
import { Cell, Label, LabelList, Pie, PieChart, PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, RadialBar, RadialBarChart, Sector } from "@statosphere/ui/charts";

const browsers = [
  { browser: "chrome", visitors: 40, fill: "rgb(255, 0, 0)" },
  { browser: "safari", visitors: 30, fill: "rgb(0, 128, 0)" },
  { browser: "firefox", visitors: 20, fill: "rgb(0, 0, 255)" },
  { browser: "other", visitors: 10, fill: "rgb(128, 128, 128)" },
];

const months = [
  { month: "January", desktop: 186, mobile: 80 },
  { month: "February", desktop: 305, mobile: 200 },
  { month: "March", desktop: 237, mobile: 120 },
  { month: "April", desktop: 73, mobile: 190 },
  { month: "May", desktop: 209, mobile: 130 },
  { month: "June", desktop: 214, mobile: 140 },
];

const config = {
  visitors: { label: "Visitors" },
  chrome: { label: "Chrome", color: "rgb(255, 0, 0)" },
  safari: { label: "Safari", color: "rgb(0, 128, 0)" },
  firefox: { label: "Firefox", color: "rgb(0, 0, 255)" },
  other: { label: "Other", color: "rgb(128, 128, 128)" },
  January: { label: "January" },
  February: { label: "February" },
  March: { label: "March" },
  April: { label: "April" },
  May: { label: "May" },
  June: { label: "June" },
  desktop: { label: "Desktop", color: "rgb(255, 0, 0)" },
  mobile: { label: "Mobile", color: "rgb(0, 0, 255)" },
} satisfies ChartConfig;

const Box = ({ children, class: look = "size-[250px]" }: { children: Children; class?: string }) => (
  <div>
    <button type="button">Before</button>
    <ChartContainer config={config} class={look}>
      {children}
    </ChartContainer>
    <button type="button">After</button>
  </div>
);

export const Donut = () => (
  <Box>
    <PieChart>
      <ChartTooltip content={<ChartTooltipContent hideLabel />} />
      <Pie data={browsers} dataKey="visitors" nameKey="browser" innerRadius={60} />
    </PieChart>
  </Box>
);

export const DonutWide = () => (
  <Box class="h-[200px] w-[410px]">
    <PieChart>
      <Pie data={browsers} dataKey="visitors" nameKey="browser" innerRadius={60} label />
    </PieChart>
  </Box>
);

export const TwoPies = () => (
  <Box>
    <PieChart>
      <ChartTooltip content={<ChartTooltipContent hideLabel />} />
      <Pie data={browsers} dataKey="visitors" nameKey="browser" outerRadius={60} />
      <Pie data={months} dataKey="desktop" nameKey="month" innerRadius={70} outerRadius={90} />
    </PieChart>
  </Box>
);

export const LinedPie = () => (
  <Box>
    <PieChart>
      <Pie data={browsers} dataKey="visitors" nameKey="browser" innerRadius={60} stroke="rgb(0, 0, 0)" strokeWidth={4} />
    </PieChart>
  </Box>
);

export const Coloured = () => (
  <Box>
    <PieChart>
      <Pie data={months} dataKey="desktop" nameKey="month">
        {months.map((_, i) => (
          <Cell key={i} fill={i % 2 ? "rgb(1, 2, 3)" : "rgb(4, 5, 6)"} />
        ))}
      </Pie>
      <ChartLegend content={<ChartLegendContent nameKey="month" />} class="mt-8" />
    </PieChart>
  </Box>
);

export const Centre = () => (
  <Box>
    <PieChart>
      <Pie data={browsers} dataKey="visitors" innerRadius={60}>
        <LabelList dataKey="browser" position="center" />
        <Label
          content={({ viewBox }) => (
            <text data-testid="centre" x={viewBox.cx} y={viewBox.cy} text-anchor="middle" dominant-baseline="middle">
              100
            </text>
          )}
        />
      </Pie>
    </PieChart>
  </Box>
);

const web = (
  <RadarChart data={months}>
    <ChartTooltip content={<ChartTooltipContent />} />
    <PolarAngleAxis dataKey="month" />
    <PolarGrid />
    <PolarRadiusAxis angle={60} />
    <Radar dataKey="desktop" fill="var(--color-desktop)" fillOpacity={0.6} dot={{ r: 4 }} />
    <Radar dataKey="mobile" fill="var(--color-mobile)" fillOpacity={0.6} />
  </RadarChart>
);

export const Web = () => <Box>{web}</Box>;

export const WebWithLegend = () => (
  <Box>
    <RadarChart data={months} margin={{ top: -40, bottom: -10 }}>
      <PolarAngleAxis dataKey="month" />
      <PolarGrid />
      <Radar dataKey="desktop" fill="var(--color-desktop)" />
      <ChartLegend content={<ChartLegendContent />} class="mt-8" />
    </RadarChart>
  </Box>
);

export const WebWithLegendAbove = () => (
  <Box>
    <RadarChart data={months}>
      <PolarGrid />
      <Radar dataKey="desktop" fill="var(--color-desktop)" />
      <ChartLegend verticalAlign="top" content={<ChartLegendContent />} />
    </RadarChart>
  </Box>
);

export const Rings = () => (
  <Box>
    <RadialBarChart data={browsers} innerRadius={30} outerRadius={110}>
      <ChartTooltip content={<ChartTooltipContent hideLabel nameKey="browser" />} />
      <PolarGrid gridType="circle" />
      <RadialBar dataKey="visitors" background>
        <LabelList position="insideStart" dataKey="browser" />
      </RadialBar>
    </RadialBarChart>
  </Box>
);

export const StackedRings = () => (
  <Box>
    <RadialBarChart data={[{ mobile: 570, desktop: 1260 }]} endAngle={180} innerRadius={80} outerRadius={110}>
      <RadialBar dataKey="mobile" stackId="a" cornerRadius={5} fill="var(--color-mobile)" />
      <RadialBar dataKey="desktop" stackId="a" cornerRadius={5} fill="var(--color-desktop)" />
    </RadialBarChart>
  </Box>
);

const RoundRings = ({ above = false }: { above?: boolean }) => (
  <Box>
    <RadialBarChart data={[{ mobile: 570, desktop: 1260 }]} innerRadius={80} outerRadius={118}>
      <ChartLegend verticalAlign={above ? "top" : "bottom"} content={<ChartLegendContent />} class="py-8" />
      <PolarGrid gridType="circle" class="opacity-20" />
      <RadialBar dataKey="mobile" stackId="a" cornerRadius={5} fill="var(--color-mobile)" />
      <RadialBar dataKey="desktop" stackId="a" cornerRadius={5} fill="var(--color-desktop)" />
    </RadialBarChart>
  </Box>
);

export const RingsOverLegend = () => <RoundRings />;

export const RingsUnderLegend = () => <RoundRings above />;

export const Gauge = () => (
  <Box>
    <RadialBarChart data={[{ visitors: 25 }]}>
      <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
      <RadialBar dataKey="visitors" background />
    </RadialBarChart>
  </Box>
);

const arabic = [
  { month: "يناير", desktop: 186 },
  { month: "فبراير", desktop: 305 },
  { month: "مارس", desktop: 237 },
];

export const RightToLeft = () => (
  <div dir="rtl">
    <ChartContainer config={{ desktop: { label: "سطح المكتب", color: "red" } }} class="size-[250px]">
      <RadarChart data={arabic}>
        <ChartTooltip content={<ChartTooltipContent />} />
        <PolarAngleAxis dataKey="month" />
        <PolarGrid />
        <Radar dataKey="desktop" fill="var(--color-desktop)" />
      </RadarChart>
    </ChartContainer>
  </div>
);

export function Changing() {
  let few = $state(false);
  const shares = $derived(few ? browsers.slice(0, 2) : browsers);
  const marks = $derived(few ? months.slice(0, 3) : months);
  return (
    <div>
      <button type="button" onClick={() => (few = !few)}>
        Few
      </button>
      <ChartContainer config={config} class="size-[250px]">
        <PieChart data={shares}>
          <ChartTooltip content={<ChartTooltipContent hideLabel />} />
          <Pie dataKey="visitors" nameKey="browser" label />
        </PieChart>
      </ChartContainer>
      <ChartContainer config={config} class="size-[250px]">
        <RadarChart data={marks}>
          <ChartTooltip content={<ChartTooltipContent />} />
          <PolarAngleAxis dataKey="month" />
          <PolarGrid />
          <Radar dataKey="desktop" fill="var(--color-desktop)" dot />
        </RadarChart>
      </ChartContainer>
      <ChartContainer config={config} class="size-[250px]">
        <RadialBarChart data={shares}>
          <ChartTooltip content={<ChartTooltipContent hideLabel nameKey="browser" />} />
          <RadialBar dataKey="visitors" background />
        </RadialBarChart>
      </ChartContainer>
    </div>
  );
}

export const Opened = () => (
  <div>
    <ChartContainer config={config} class="size-[250px]">
      <PieChart>
        <ChartTooltip defaultIndex={2} content={<ChartTooltipContent hideLabel />} />
        <Pie data={browsers} dataKey="visitors" nameKey="browser" />
      </PieChart>
    </ChartContainer>
    <ChartContainer config={config} class="size-[250px]">
      <RadarChart data={months}>
        <ChartTooltip defaultIndex={2} content={<ChartTooltipContent />} />
        <Radar dataKey="desktop" fill="var(--color-desktop)" />
      </RadarChart>
    </ChartContainer>
    <ChartContainer config={config} class="size-[250px]">
      <RadialBarChart data={browsers}>
        <ChartTooltip defaultIndex={2} content={<ChartTooltipContent hideLabel nameKey="browser" />} />
        <RadialBar dataKey="visitors" />
      </RadialBarChart>
    </ChartContainer>
  </div>
);

const halves = [
  { browser: "chrome", visitors: 50, fill: "rgb(255, 0, 0)" },
  { browser: "safari", visitors: 50, fill: "rgb(0, 128, 0)" },
];
const quarters = [
  { browser: "chrome", visitors: 25, fill: "rgb(255, 0, 0)" },
  { browser: "safari", visitors: 75, fill: "rgb(0, 128, 0)" },
];
const thirds = [...quarters, { browser: "firefox", visitors: 100, fill: "rgb(0, 0, 255)" }];

export function Gliding() {
  let shown = $state(true);
  let step = $state(0);
  const shares = $derived(step === 0 ? halves : step === 1 ? quarters : thirds);
  return (
    <div>
      <button type="button" onClick={() => (step += 1)}>
        Next
      </button>
      <button type="button" onClick={() => (shown = !shown)}>
        Toggle
      </button>
      {shown && (
        <div>
          <ChartContainer config={config} class="size-[250px]">
            <PieChart data={shares}>
              <Pie dataKey="visitors" nameKey="browser" />
            </PieChart>
          </ChartContainer>
          <ChartContainer config={config} class="size-[250px]">
            <RadarChart data={shares}>
              <Radar dataKey="visitors" fill="red" dot />
            </RadarChart>
          </ChartContainer>
          <ChartContainer config={config} class="size-[250px]">
            <RadialBarChart data={shares}>
              <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
              <RadialBar dataKey="visitors" />
            </RadialBarChart>
          </ChartContainer>
        </div>
      )}
    </div>
  );
}

export const Squeezed = () => (
  <div id="room" class="w-[250px]">
    <div class="h-0 w-[250px]">
      <PieChart>
        <Pie data={browsers} dataKey="visitors" nameKey="browser" innerRadius={20} outerRadius={80} />
      </PieChart>
    </div>
    <div class="h-[250px] w-0">
      <RadialBarChart data={browsers} innerRadius={20} outerRadius={140}>
        <RadialBar dataKey="visitors" background />
      </RadialBarChart>
    </div>
  </div>
);

export function PickedSlice() {
  let picked = $state("chrome");
  const active = $derived(browsers.findIndex((one) => one.browser === picked));
  return (
    <div>
      <Select value={picked} onValueChange={(value) => (picked = value ?? "chrome")}>
        <SelectTrigger aria-label="Browser">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {browsers.map((one) => (
            <SelectItem key={one.browser} value={one.browser}>
              {one.browser}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <ChartContainer config={config} class="size-[250px]">
        <PieChart>
          <ChartTooltip content={<ChartTooltipContent hideLabel />} />
          <Pie
            data={browsers}
            dataKey="visitors"
            nameKey="browser"
            innerRadius={60}
            activeIndex={active}
            shape={({ isActive, outerRadius, ...props }) =>
              isActive ? (
                <g data-look="picked">
                  <Sector {...props} outerRadius={outerRadius + 10} />
                  <Sector {...props} outerRadius={outerRadius + 25} innerRadius={outerRadius + 12} />
                </g>
              ) : (
                <g data-look="plain">
                  <Sector {...props} outerRadius={outerRadius} />
                </g>
              )
            }
          >
            <Label>
              <text data-testid="total" x="0" y="0" text-anchor="middle" dominant-baseline="middle">
                {browsers[active]?.visitors}
              </text>
            </Label>
          </Pie>
        </PieChart>
      </ChartContainer>
    </div>
  );
}
