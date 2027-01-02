import { Area, AreaChart, Bar, BarChart, LabelList, Line, LineChart, XAxis, YAxis } from "@statosphere/ui/charts";
import { type ChartConfig, ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent } from "@statosphere/ui/chart";

const pages = [
  { name: "Page A", uv: 400, pv: 2400, kind: "first", fill: "rgb(1, 1, 1)" },
  { name: "Page B", uv: 300, pv: 4567, kind: "second", fill: "rgb(2, 2, 2)" },
  { name: "Page C", uv: 300, pv: 1398, kind: "first", fill: "rgb(3, 3, 3)" },
  { name: "Page D", uv: 200, pv: 9800, kind: "second", fill: "rgb(4, 4, 4)" },
  { name: "Page E", uv: 278, pv: 3908, kind: "first", fill: "rgb(5, 5, 5)" },
  { name: "Page F", uv: 189, pv: 4800, kind: "second", fill: "rgb(6, 6, 6)" },
];
const rows = pages.map(({ name, uv, pv, kind }) => ({ name, uv, pv, kind }));

const Mark = ({ class: look }: { class?: string }) => (
  <svg class={`own-icon ${look ?? ""}`} viewBox="0 0 10 10">
    <circle cx="5" cy="5" r="5" />
  </svg>
);

const config = { uv: { label: "Users", color: "rgb(255, 0, 0)" }, pv: { label: "Views", color: "rgb(0, 0, 255)" } } satisfies ChartConfig;
const pictured = { uv: { label: "Users", color: "rgb(255, 0, 0)", icon: Mark }, pv: { label: "Views", color: "rgb(0, 0, 255)", icon: Mark } } satisfies ChartConfig;
const kinds = { total: { label: "In total" }, uv: { label: "Users", color: "rgb(255, 0, 0)" }, first: { label: "First kind", color: "rgb(0, 255, 0)" }, second: { label: "Second kind", color: "rgb(0, 255, 255)" } } satisfies ChartConfig;
const size = "aspect-auto h-[300px] w-[500px]";

export const InArea = () => (
  <ChartContainer config={config} class={size}>
    <AreaChart data={rows}>
      <XAxis dataKey="name" />
      <YAxis />
      <ChartTooltip content={<ChartTooltipContent />} />
      <Area dataKey="uv" stroke="var(--color-uv)" fill="var(--color-uv)" />
    </AreaChart>
  </ChartContainer>
);

export const InBar = () => (
  <ChartContainer config={config} class={size}>
    <BarChart data={rows}>
      <XAxis dataKey="name" />
      <YAxis />
      <ChartTooltip content={<ChartTooltipContent />} />
      <Bar dataKey="uv" fill="var(--color-uv)" />
    </BarChart>
  </ChartContainer>
);

export const Labelled = () => (
  <ChartContainer config={config} class={size}>
    <BarChart data={rows}>
      <ChartTooltip content={<ChartTooltipContent hideLabel />} />
      <Bar dataKey="uv" stackId="a" fill="var(--color-uv)">
        <LabelList position="center" />
      </Bar>
      <Bar dataKey="pv" stackId="a" fill="var(--color-pv)">
        <LabelList position="center" />
      </Bar>
    </BarChart>
  </ChartContainer>
);

export const InLine = () => (
  <ChartContainer config={config} class={size}>
    <LineChart data={rows}>
      <XAxis dataKey="name" />
      <YAxis />
      <ChartTooltip content={<ChartTooltipContent />} />
      <Line dataKey="uv" stroke="var(--color-uv)" />
    </LineChart>
  </ChartContainer>
);

export const Across = () => (
  <ChartContainer config={config} class={size}>
    <BarChart data={rows} layout="vertical">
      <XAxis type="number" hide />
      <YAxis dataKey="name" type="category" />
      <ChartTooltip content={<ChartTooltipContent />} />
      <Bar dataKey="uv" fill="var(--color-uv)" />
    </BarChart>
  </ChartContainer>
);

export const WithoutAxes = () => (
  <ChartContainer config={config} class={size}>
    <AreaChart data={rows}>
      <ChartTooltip content={<ChartTooltipContent />} />
      <Area dataKey="uv" />
    </AreaChart>
  </ChartContainer>
);

export const Reversed = () => (
  <ChartContainer config={config} class={size}>
    <AreaChart data={rows}>
      <XAxis dataKey="name" reversed />
      <YAxis orientation="right" />
      <ChartTooltip content={<ChartTooltipContent />} />
      <Area dataKey="uv" />
    </AreaChart>
  </ChartContainer>
);

export const Starting = () => (
  <main>
    {[3, 6, 99, -1, NaN].map((index) => (
      <div data-testid={`${index}`}>
        <ChartContainer config={config} class={size}>
          <BarChart data={rows}>
            <XAxis dataKey="name" />
            <YAxis />
            <ChartTooltip defaultIndex={index} content={<ChartTooltipContent />} />
            <Bar dataKey="uv" fill="var(--color-uv)" />
          </BarChart>
        </ChartContainer>
      </div>
    ))}
  </main>
);

export const Plain = () => (
  <ChartContainer config={config} class={size}>
    <LineChart data={rows}>
      <XAxis dataKey="name" />
      <ChartTooltip cursor={false} content={<p>My own content</p>} />
      <Line dataKey="uv" activeDot={{ r: 7, fill: "rgb(7, 7, 7)" }} />
      <Line dataKey="pv" activeDot={false} />
    </LineChart>
  </ChartContainer>
);

const Told = ({ id, ...content }: { id: string; indicator?: "line" | "dot" | "dashed"; hideLabel?: boolean; hideIndicator?: boolean }) => (
  <div data-testid={id}>
    <ChartContainer config={config} class={size}>
      <BarChart data={rows}>
        <XAxis dataKey="name" />
        <ChartTooltip defaultIndex={1} content={<ChartTooltipContent {...content} />} />
        <Bar dataKey="uv" fill="var(--color-uv)" />
        <Bar dataKey="pv" fill="var(--color-pv)" />
      </BarChart>
    </ChartContainer>
  </div>
);

export const Contents = () => (
  <main>
    <Told id="dot" />
    <Told id="line" indicator="line" />
    <Told id="dashed" indicator="dashed" />
    <Told id="no label" hideLabel />
    <Told id="no indicator" hideIndicator />
    <div data-testid="one line">
      <ChartContainer config={config} class={size}>
        <BarChart data={rows}>
          <XAxis dataKey="name" />
          <ChartTooltip defaultIndex={1} content={<ChartTooltipContent indicator="line" />} />
          <Bar dataKey="uv" fill="var(--color-uv)" />
        </BarChart>
      </ChartContainer>
    </div>
    <div data-testid="icons">
      <ChartContainer config={pictured} class={size}>
        <BarChart data={rows}>
          <XAxis dataKey="name" />
          <ChartTooltip defaultIndex={1} content={<ChartTooltipContent />} />
          <ChartLegend content={<ChartLegendContent />} />
          <Bar dataKey="uv" fill="var(--color-uv)" />
          <Bar dataKey="pv" fill="var(--color-pv)" />
        </BarChart>
      </ChartContainer>
    </div>
    <div data-testid="keys">
      <ChartContainer config={kinds} class={size}>
        <BarChart data={pages}>
          <XAxis dataKey="name" />
          <ChartTooltip defaultIndex={1} content={<ChartTooltipContent nameKey="kind" labelKey="total" />} />
          <Bar dataKey="uv" fill="var(--color-uv)" />
        </BarChart>
      </ChartContainer>
    </div>
    <div data-testid="formatted">
      <ChartContainer config={config} class={size}>
        <BarChart data={rows}>
          <XAxis dataKey="name" />
          <ChartTooltip
            defaultIndex={1}
            content={
              <ChartTooltipContent
                labelFormatter={(value, items) => `${value} of ${items.length}`}
                formatter={({ value, name, item, index, payload }) => (
                  <b>
                    {index} {name} {value} {item.color} {String(payload.kind)}
                  </b>
                )}
              />
            }
          />
          <Bar dataKey="uv" fill="rgb(1, 2, 3)" />
          <Bar dataKey="pv" fill="rgb(4, 5, 6)" />
        </BarChart>
      </ChartContainer>
    </div>
  </main>
);

export function Shrinking() {
  let count = $state(6);
  const shown = $derived(rows.slice(0, count));
  return (
    <div>
      <button type="button" onClick={() => (count = 3)}>
        Show 3
      </button>
      <button type="button" onClick={() => (count = 5)}>
        Show 5
      </button>
      <ChartContainer config={config} class={size}>
        <AreaChart data={shown}>
          <XAxis dataKey="name" />
          <YAxis />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Area dataKey="uv" />
        </AreaChart>
      </ChartContainer>
    </div>
  );
}

export function Growing() {
  let shown = $state(rows);
  return (
    <div>
      <button type="button" onClick={() => (shown = [...shown, { name: "Page X", uv: 23092, pv: 223, kind: "last" }])}>
        Add
      </button>
      <ChartContainer config={config} class={size}>
        <LineChart data={shown}>
          <XAxis dataKey="name" />
          <YAxis />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Line dataKey="uv" />
        </LineChart>
      </ChartContainer>
    </div>
  );
}

export const Two = () => (
  <div>
    {["uv", "pv"].map((key) => (
      <ChartContainer config={config} class={size}>
        <AreaChart data={rows} aria-label={key}>
          <XAxis dataKey="name" />
          <YAxis />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Area dataKey={key} />
        </AreaChart>
      </ChartContainer>
    ))}
  </div>
);

export function Picked() {
  let active = $state<"uv" | "pv">("uv");
  const shown = $derived(rows.map((row) => ({ name: row.name, views: row[active] })));
  return (
    <div>
      <button type="button" onClick={() => (active = "pv")}>
        Views
      </button>
      <ChartContainer config={config} class={size} style={`--color-active:var(--color-${active})`}>
        <BarChart data={shown}>
          <XAxis dataKey="name" />
          <YAxis />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Bar dataKey="views" fill="var(--color-active)" />
        </BarChart>
      </ChartContainer>
    </div>
  );
}

export const Legends = () => (
  <main>
    <div data-testid="below">
      <ChartContainer config={config} class={size}>
        <BarChart data={rows}>
          <ChartLegend content={<ChartLegendContent />} />
          <Bar dataKey="uv" fill="var(--color-uv)" />
          <Bar dataKey="pv" fill="var(--color-pv)" />
        </BarChart>
      </ChartContainer>
    </div>
    <div data-testid="above">
      <ChartContainer config={config} class={size}>
        <BarChart data={rows}>
          <ChartLegend verticalAlign="top" content={<ChartLegendContent hideIcon class="own-class" />} />
          <Bar dataKey="uv" fill="var(--color-uv)" />
          <Bar dataKey="missing" fill="var(--color-pv)" />
        </BarChart>
      </ChartContainer>
    </div>
    <div data-testid="own">
      <ChartContainer config={config} class={size}>
        <BarChart data={rows}>
          <ChartLegend content={<p>My own legend</p>} />
          <Bar dataKey="uv" fill="var(--color-uv)" />
        </BarChart>
      </ChartContainer>
    </div>
    <div data-testid="none">
      <ChartContainer config={config} class={size}>
        <BarChart data={rows}>
          <Bar dataKey="uv" fill="var(--color-uv)" />
        </BarChart>
      </ChartContainer>
    </div>
  </main>
);
