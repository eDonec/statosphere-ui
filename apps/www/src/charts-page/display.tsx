import { Button } from "@statosphere/ui/button";
import { AreaChartIcon, BarChartBigIcon, CheckIcon, ClipboardIcon, HexagonIcon, LineChartIcon, MousePointer2Icon, PieChartIcon, RadarIcon } from "@statosphere/ui/icons/lucide";
import { Separator } from "@statosphere/ui/separator";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@statosphere/ui/sheet";
import { readFile } from "node:fs/promises";
import { raw } from "statosphere";
import { Language } from "../../docs-engine/components/icons";
import { highlight } from "../../docs-engine/highlight";
import copy from "../behaviours/copy-code.client";
import { asInstalled } from "../blocks-page/source";
import type { Chart, ChartType } from "./charts";
import "../../docs-engine/palette.css";
import "../../docs-engine/docs.css";

const signs = {
  area: { Sign: AreaChartIcon, label: "Area Chart" },
  bar: { Sign: BarChartBigIcon, label: "Bar Chart" },
  line: { Sign: LineChartIcon, label: "Line Chart" },
  pie: { Sign: PieChartIcon, label: "Pie Chart" },
  radar: { Sign: HexagonIcon, label: "Radar Chart" },
  radial: { Sign: RadarIcon, label: "Radial Chart" },
  tooltip: { Sign: MousePointer2Icon, label: "Tooltip" },
};

const Copy = ({ class: look }: { class: string }) => (
  <div use={copy} class="flex">
    <Button variant="ghost" size="icon" class={`group/copy ${look}`} title="Copy the code">
      <ClipboardIcon class="group-data-copied/copy:hidden" />
      <CheckIcon class="hidden group-data-copied/copy:block" />
      <span class="sr-only">Copy the code</span>
    </Button>
  </div>
);

export async function ChartDisplay({ type, name, Shown, wide = false }: Chart & { type: ChartType }) {
  const { Sign, label } = signs[type];
  const code = asInstalled(await readFile(`src/charts/${name}.tsx`, "utf8"));
  const html = await highlight({ code, language: "tsx", palette: "source" });
  return (
    <figure id={name} aria-label={name} class={["relative flex min-w-0 scroll-mt-20 flex-col", wide && "md:col-span-2 lg:col-span-3"]}>
      <div class="flex items-center gap-2 px-3 py-2.5">
        <div class="flex items-center gap-1.5 ps-1 text-[13px] text-muted-foreground [&>svg]:size-[0.9rem]">
          <Sign /> {label}
        </div>
        <div class="ms-auto flex items-center gap-2">
          <Copy class="size-6 rounded-[6px] bg-transparent text-foreground shadow-none hover:bg-muted [&_svg]:size-3" />
          <Separator orientation="vertical" class="mx-0 hidden h-4! self-center! md:flex" />
          <Sheet>
            <SheetTrigger
              render={<Button size="sm" variant="outline" class="h-6 rounded-[6px] border bg-transparent px-2 text-xs text-foreground shadow-none hover:bg-muted" />}
            >
              View Code
            </SheetTrigger>
            <SheetContent class="gap-0 border-l-0 p-0 max-md:data-[side=right]:w-full data-[side=right]:sm:max-w-none md:data-[side=right]:w-[700px] dark:border-l">
              <SheetHeader class="sr-only">
                <SheetTitle>Code</SheetTitle>
                <SheetDescription>View the code for the chart.</SheetDescription>
              </SheetHeader>
              <div class="flex min-h-0 flex-1 flex-col p-4">
                <figure data-rehype-pretty-code-figure class="mx-0! mt-0! flex min-h-0 min-w-0 flex-1 flex-col">
                  <figcaption class="flex h-12 shrink-0 items-center gap-2 border-b py-2 ps-4 pe-10 text-foreground [&>svg]:size-4 [&>svg]:opacity-70">
                    <Language name="tsx" />
                    {name}
                    <div class="ms-auto">
                      <Copy class="size-7" />
                    </div>
                  </figcaption>
                  <pre tabindex={0} class="no-scrollbar min-h-0 flex-1 overflow-auto px-0 py-3.5 outline-none">
                    <code data-line-numbers data-language="tsx">
                      {raw(html)}
                    </code>
                  </pre>
                </figure>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
      <div class="flex min-w-0 flex-1 flex-col *:flex-1">
        <Shown />
      </div>
    </figure>
  );
}
