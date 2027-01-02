import { ChartData, ChartNames, ChartParts, type Series } from "../charts/parts";
import { LegendPlace } from "../charts/legend";
import { ChartPoint } from "../charts/tooltip";
import type { Row } from "../lib/chart/layout";
import { cn } from "../lib/cn";
import type { Props } from "../lib/props";
import { styleText } from "../lib/style";

export { Legend as ChartLegend } from "../charts/legend";
export { Tooltip as ChartTooltip } from "../charts/tooltip";

const THEMES = { light: "", dark: ".dark" } as const;

export type ChartConfig = Record<
  string,
  { label?: string; icon?: (props: { class?: string }) => JSX.Element } & ({ color?: string; theme?: never } | { color?: never; theme: Record<keyof typeof THEMES, string> })
>;

const ChartContext = $context<{ config: ChartConfig }>();

export type ChartContainerProps = Props<"div"> & { config: ChartConfig };

export function ChartContainer({ id, class: look, style, config, children, ...props }: ChartContainerProps) {
  const own = $id();
  const chart = `chart-${id ?? own}`;
  return (
    <ChartContext.Provider value={{ config }}>
      <ChartNames.Provider value={{ names: Object.fromEntries(Object.entries(config).map(([key, item]) => [key, item.label])) }}>
        <div
          data-slot="chart"
          data-chart={chart}
          class={cn(
            "cn-chart flex aspect-video justify-center text-xs [&_.recharts-cartesian-axis-tick]:text-muted-foreground [&_.recharts-cartesian-grid-line[stroke='#ccc']]:stroke-border/50",
            look,
          )}
          {...props}
          style={styleText(style as JSX.Style)}
        >
          <ChartStyle id={chart} config={config} />
          {children}
        </div>
      </ChartNames.Provider>
    </ChartContext.Provider>
  );
}

export function ChartStyle({ id, config }: { id: string; config: ChartConfig }) {
  const colors = Object.entries(config).filter(([, { theme, color }]) => theme ?? color);
  if (!colors.length) return <></>;
  return (
    <style>
      {Object.entries(THEMES)
        .map(([theme, prefix]) => `${prefix} [data-chart=${id}]{${colors.map(([key, item]) => `--color-${key}:${item.theme?.[theme as keyof typeof THEMES] ?? item.color};`).join("")}}`)
        .join("")}
    </style>
  );
}

const byName = (a: Series, b: Series): number => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
const plain = (value: unknown): string => (typeof value === "number" ? value.toLocaleString() : String(value ?? ""));

export interface ChartTooltipItem {
  dataKey: string;
  name: string;
  value: Row[string] | undefined;
  color: string;
  payload: Row;
}

export interface ChartTooltipFormatterProps {
  value: string | number;
  name: string;
  item: ChartTooltipItem;
  index: number;
  payload: Row;
}

export type ChartTooltipContentProps = {
  class?: string;
  indicator?: "line" | "dot" | "dashed";
  hideLabel?: boolean;
  hideIndicator?: boolean;
  labelClass?: string;
  labelFormatter?: (value: string, payload: ChartTooltipItem[]) => string;
  formatter?: (props: ChartTooltipFormatterProps) => JSX.Element;
  color?: string;
  nameKey?: string;
  labelKey?: string;
};

const textOf = (names: readonly (readonly [string, string])[], row: Row, key: string): string | undefined => {
  const own = row[key];
  return names.find(([name]) => name === own)?.[1] ?? names.find(([name]) => name === key)?.[1];
};

function Picture({ of }: { of: string }) {
  const { config } = $use(ChartContext);
  const Icon = config[of]?.icon;
  return Icon ? <Icon /> : <></>;
}

const Told = ({ formatter, item, name, index, row }: { formatter: NonNullable<ChartTooltipContentProps["formatter"]>; item: ChartTooltipItem; name: string; index: number; row: Row }) => (
  <div class="contents">{formatter({ value: typeof item.value === "number" ? item.value : String(item.value ?? ""), name, item, index, payload: row })}</div>
);

export function ChartTooltipContent({ class: look, indicator = "dot", hideLabel = false, hideIndicator = false, labelClass, labelFormatter, formatter, color, nameKey, labelKey }: ChartTooltipContentProps) {
  const { config } = $use(ChartContext);
  const { kind, series, labelKey: axisKey } = $use(ChartParts);
  const { data } = $use(ChartData);
  const { index } = $use(ChartPoint);
  const lines = series.map(({ dataKey, name, color: own }, at) => ({ at, dataKey, name, own, key: nameKey ?? name }));
  const nested = lines.length === 1 && indicator !== "dot";
  const names = Object.entries(config).flatMap(([key, { label }]): [string, string][] => (label ? [[key, label]] : []));
  const first = labelKey ?? series[0]?.dataKey ?? "value";
  const repeats = hideLabel && kind !== "pie" && [axisKey, labelKey, nameKey, labelFormatter].every((given) => given === undefined);
  const row = $derived(data[index] ?? {});
  const items = $derived(lines.map(({ dataKey, name, own }): ChartTooltipItem => ({ dataKey, name, value: row[dataKey], color: color ?? String(row.fill ?? own), payload: row })));
  const said = $derived(labelKey === undefined && axisKey !== undefined && typeof row[axisKey] === "string" ? (names.find(([key]) => key === row[axisKey])?.[1] ?? String(row[axisKey])) : (textOf(names, row, first) ?? ""));
  const label = $derived(labelFormatter ? labelFormatter(said, items) : said);
  return (
    <div class={cn("cn-chart-tooltip grid min-w-32 items-start", look)}>
      {!nested && !repeats && <div class={cn("font-medium empty:hidden", labelClass, hideLabel && "sr-only")}>{label}</div>}
      <div class="grid gap-1.5">
        {lines.map((one) => (
          <div class={cn("flex w-full flex-wrap items-stretch gap-2 [&>svg]:h-2.5 [&>svg]:w-2.5 [&>svg]:text-muted-foreground", indicator === "dot" && "items-center")}>
            {formatter ? (
              <Told formatter={formatter} item={items[one.at]!} name={one.name} index={one.at} row={row} />
            ) : (
              <>
                {config[one.key]?.icon ? (
                  <Picture of={one.key} />
                ) : (
                  !hideIndicator && (
                    <div
                      class={cn(
                        "shrink-0 rounded-[2px] border-(--color-border) bg-(--color-bg) forced-color-adjust-none",
                        indicator === "dot" && "h-2.5 w-2.5",
                        indicator === "line" && "w-1",
                        indicator === "dashed" && "w-0 border-[1.5px] border-dashed bg-transparent",
                        nested && indicator === "dashed" && "my-0.5",
                      )}
                      style={{ "--color-bg": items[one.at]!.color, "--color-border": items[one.at]!.color }}
                    />
                  )
                )}
                <div class={cn("flex flex-1 justify-between leading-none", nested ? "items-end" : "items-center")}>
                  <div class="grid gap-1.5">
                    {nested && !repeats && <div class={cn("font-medium empty:hidden", labelClass, hideLabel && "sr-only")}>{label}</div>}
                    <span class="text-muted-foreground">{textOf(names, row, one.key) ?? (typeof row[one.key] === "string" ? String(row[one.key]) : one.name)}</span>
                  </div>
                  <span class="font-mono font-medium text-foreground tabular-nums">{plain(items[one.at]!.value)}</span>
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export type ChartLegendContentProps = Props<"div"> & { hideIcon?: boolean; nameKey?: string };

export function ChartLegendContent({ class: look, hideIcon = false, nameKey, ...props }: ChartLegendContentProps) {
  const { config } = $use(ChartContext);
  const { series, entries = series } = $use(ChartParts);
  const { verticalAlign, look: given } = $use(LegendPlace);
  return (
    <div class={cn("flex items-center justify-center gap-4", verticalAlign === "top" ? "pb-3" : "pt-3", given, look)} {...props}>
      {entries.toSorted(byName).map((one) => {
        const key = nameKey ?? one.dataKey;
        const item = config[String(one.row?.[key])] ?? config[key];
        const Icon = item?.icon;
        return (
          <div class="flex items-center gap-1.5 [&>svg]:h-3 [&>svg]:w-3 [&>svg]:text-muted-foreground">
            {Icon && !hideIcon ? <Icon /> : <div class="h-2 w-2 shrink-0 rounded-[2px] forced-color-adjust-none" style={{ "background-color": one.color }} />}
            {item?.label}
          </div>
        );
      })}
    </div>
  );
}

