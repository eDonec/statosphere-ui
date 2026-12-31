import type { Children } from "statosphere";
import { Input } from "@statosphere/ui/input";
import { NativeSelect, NativeSelectOption } from "@statosphere/ui/native-select";
import { ArrowDownIcon, ArrowUpIcon } from "@statosphere/ui/icons/lucide";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@statosphere/ui/table";
import { cn } from "@statosphere/ui/lib/cn";
import compare from "../behaviours/compare.client";
import { smallest } from "../../../../bench/src/speed/stats";
import { site } from "../config";
import { code, compared, count, larger, page, speed } from "./data";
import { time, weight } from "./format";
import { Pair } from "./pair";
import { base, measured, npm, react, shadcn, together, versions } from "./sizes";
import { byChance, headline, isMeasured, losses, tally, verdictsOf } from "./speed";

const all = compared.length;
const scale = Math.max(...compared.map(({ script }) => Math.max(script.ours, script.theirs)));
const timed = compared.flatMap((row) => (isMeasured(row.speed) ? [row.speed] : []));
const verdicts = tally(timed.map(({ interactions }) => headline(interactions[0]!).verdict));
const comparisons = timed.flatMap(verdictsOf);
const overall = tally(comparisons);
const both = code(together);
const smaller = count((row) => row.page.ours < row.page.theirs);
const htmlLarger = count((row) => larger(row.html));
const notes = "flex list-disc flex-col gap-1.5 ps-5";
const source = `${site.links.github}/blob/master/bench/README.md`;

const Total = ({ name, ours, theirs, children }: { name: string; ours: string; theirs: string; children: Children }) => (
  <div class="flex flex-col gap-1 rounded-2xl border bg-card p-5 text-card-foreground">
    <dt class="text-sm text-muted-foreground">{name}</dt>
    <dd class="flex flex-wrap items-baseline gap-x-2 tabular-nums">
      <span class="text-2xl font-semibold tracking-tight">{ours}</span>
      <span class="text-sm text-muted-foreground">shadcn/ui: {theirs}</span>
    </dd>
    <dd class="text-sm text-muted-foreground">{children}</dd>
  </div>
);

const Sorter = ({ by, class: look, children }: { by: string; class?: string; children: string }) => (
  <TableHead class={cn("sticky top-0 z-10 bg-background", look)} aria-sort={by === "name" ? "ascending" : undefined}>
    <span class="hidden noscript:inline">{children}</span>
    <button type="button" data-sort={by} class="group/sort -mx-1 inline-flex items-center gap-1 rounded-sm px-1 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 noscript:hidden">
      {children}
      <ArrowUpIcon class="hidden size-3.5 in-aria-[sort=ascending]:block" />
      <ArrowDownIcon class="hidden size-3.5 in-aria-[sort=descending]:block" />
    </button>
  </TableHead>
);

const Command = ({ children }: { children: string }) => <code class="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[0.85em] whitespace-nowrap">{children}</code>;

const Day = ({ children }: { children: string }) => <span class="whitespace-nowrap">{children}</span>;

const Condition = ({ name, class: look, children }: { name: string; class?: string; children: Children }) => (
  <div class={look}>
    <dt class="font-medium text-foreground">{name}</dt>
    <dd>{children}</dd>
  </div>
);

export const Benchmark = () => (
  <section id="benchmark" aria-labelledby="benchmark-title" class="style-rhea container-wrapper scroll-mt-20">
    <div class="container flex max-w-5xl flex-col gap-8 px-4 py-12 md:py-20">
      <div class="flex flex-col items-center gap-2 text-center">
        <h2 id="benchmark-title" class="text-2xl font-semibold tracking-tight text-balance xl:text-4xl">
          TMBB: the Trust Me Bro Benchmark
        </h2>
        <p class="max-w-2xl text-balance sm:text-lg">
          Or don't: <a href={source} class="underline underline-offset-4">run it yourself</a> with <Command>npm run bench</Command>{speed ? <> and <Command>npm run speed -w bench</Command></> : null}.
        </p>
        <p class="max-w-2xl text-sm text-balance text-muted-foreground">
          Every component beside its counterpart in shadcn/ui on Base UI, its default. Sizes are minified, with gzip.
        </p>
      </div>
      <dl class={["grid gap-4", speed ? "sm:grid-cols-2" : "md:grid-cols-3"]}>
        <Total name={`Script of all ${all} components`} ours={weight(together.script.ours)} theirs={weight(together.script.theirs)}>
          Without React, which shadcn/ui needs too: {weight(react)} more. {count(({ script }) => script.ours === 0)} of ours have no script at all, {count(({ script }) => script.theirs === 0)} of theirs.
        </Total>
        <Total name={`Styles of all ${all} components`} ours={weight(together.style.ours)} theirs={weight(together.style.theirs)}>
          {larger(together.style) ? "Ours are larger" : "Ours are not larger"}, and so are those of {larger(together.style) ? count((row) => larger(row.style)) : count((row) => !larger(row.style))} single components. With the script: {weight(both.ours)}, shadcn/ui {weight(both.theirs)}.
        </Total>
        <Total name="Whole page with one component" ours={weight(page.ours)} theirs={weight(page.theirs)}>
          The median of {all} example pages: HTML, all styles and all script, React included. Ours is smaller in {smaller === all ? `all ${all}` : `${smaller} of ${all}`}.
        </Total>
        {speed ? (
          <Total name="First use of a component" ours={`${verdicts.faster} faster`} theirs={`${verdicts.slower} faster`}>
            {verdicts.tie} tie. The {timed.length} components whose use we timed, on a processor slowed {speed.conditions.slowdown} times. All {comparisons.length} timings, of first and later uses, slowed and at full speed: {overall.faster} faster, {overall.tie} tie, {overall.slower} slower.
          </Total>
        ) : null}
      </dl>
      <div use={compare} load="visible" class="flex flex-col gap-3">
        <div class="flex flex-wrap items-center gap-3">
          <div class="flex w-full flex-wrap items-center gap-3 sm:w-auto noscript:hidden">
            <Input type="search" aria-label="Find a component" placeholder="Find a component" class="w-full sm:w-56" />
            <NativeSelect aria-label="Components to show">
              <NativeSelectOption value="">All components</NativeSelectOption>
              <NativeSelectOption value="still">Without script</NativeSelectOption>
              <NativeSelectOption value="larger">With larger styles than shadcn/ui</NativeSelectOption>
              {speed ? (
                <>
                  <NativeSelectOption value="faster">Faster at first use</NativeSelectOption>
                  <NativeSelectOption value="tie">A tie at first use</NativeSelectOption>
                  <NativeSelectOption value="slower">Slower in any timing</NativeSelectOption>
                </>
              ) : null}
            </NativeSelect>
            <p role="status" class="text-sm text-muted-foreground tabular-nums">
              {all} components
            </p>
          </div>
          <p class="ms-auto flex gap-4 text-sm" aria-hidden="true">
            <span class="flex items-center gap-1.5">
              <span class="size-2.5 rounded-full bg-primary" />
              StatoSphere UI
            </span>
            <span class="flex items-center gap-1.5 text-muted-foreground">
              <span class="size-2.5 rounded-full bg-muted-foreground/35" />
              shadcn/ui
            </span>
          </p>
        </div>
        <div role="region" tabindex={0} aria-labelledby="benchmark-title" class="max-h-128 overflow-auto rounded-2xl border outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&_[data-slot=table-container]]:overflow-visible">
          <Table>
            <TableHeader>
              <TableRow>
                <Sorter by="name">Component</Sorter>
                <Sorter by="script" class="md:w-1/2">Script</Sorter>
                <Sorter by="style">Styles</Sorter>
                {speed ? <Sorter by="speed">First use</Sorter> : null}
              </TableRow>
            </TableHeader>
            <TableBody>
              {compared.map((row) => {
                const main = isMeasured(row.speed) ? row.speed.interactions[0] : undefined;
                const result = main && headline(main);
                const lost = losses(row.speed);
                return (
                  <TableRow data-name={row.name} data-script={row.script.ours} data-style={row.style.ours} data-speed={result?.ours.median} data-kinds={[row.script.ours ? "" : "still", larger(row.style) ? "larger" : "", result && result.verdict !== "slower" ? result.verdict : "", lost ? "slower" : ""].filter(Boolean).join(" ")}>
                    <th scope="row" class="p-2 text-start align-middle font-medium">
                      <a href={row.href} class="underline-offset-4 hover:underline">
                        {row.title}
                      </a>
                    </th>
                    <TableCell>
                      <Pair {...row.script} format={weight} scale={scale} />
                    </TableCell>
                    <TableCell>
                      <Pair {...row.style} format={weight} />
                    </TableCell>
                    {speed ? (
                      <TableCell class="whitespace-normal">
                        {main && result ? (
                          <span class="flex flex-col gap-1">
                            <Pair ours={result.ours.median} theirs={result.theirs.median} format={time} />
                            <span class="text-xs text-muted-foreground">
                              {main.action}: {result.verdict}
                              {main.note ? `. ${main.note}` : ""}
                            </span>
                            {lost ? (
                              <a href={`${row.href}#compared`} class="w-fit text-xs font-medium underline underline-offset-4">
                                {`${lost[0]!.toUpperCase()}${lost.slice(1)}`}
                              </a>
                            ) : null}
                          </span>
                        ) : (
                          <span class="text-muted-foreground">Not timed</span>
                        )}
                      </TableCell>
                    ) : null}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>
      <div class="flex flex-col gap-4 text-sm text-muted-foreground">
        <h3 class="text-base font-medium text-foreground">Conditions of the test</h3>
        <dl class="grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
          {speed ? (
            <>
              <Condition name="Processor">
                {speed.conditions.machine.processor}, {speed.conditions.machine.cores} cores, {speed.conditions.machine.threads} threads
              </Condition>
              <Condition name="Memory">{speed.conditions.machine.memory}</Condition>
              <Condition name="System">{speed.conditions.machine.system}</Condition>
              <Condition name="Browser">
                {speed.conditions.browser.name} {speed.conditions.browser.version}, {speed.conditions.browser.mode}, {speed.conditions.viewport.width} × {speed.conditions.viewport.height}
              </Condition>
              <Condition name="Graphics card">{speed.conditions.browser.graphics}</Condition>
              <Condition name="Samples">{speed.conditions.samples} on each side</Condition>
              <Condition name="Other programs">
                Used at most {speed.conditions.load.highest} processor cores while we measured. {speed.conditions.load.repeated} {speed.conditions.load.repeated === 1 ? "part" : "parts"} measured again, because other programs were too busy.
              </Condition>
            </>
          ) : null}
          <Condition name="Date">
            {speed && speed.date.slice(0, 10) !== measured ? (
              <>
                Sizes <Day>{measured}</Day>, times <Day>{speed.date.slice(0, 10)}</Day>
              </>
            ) : (
              <Day>{measured}</Day>
            )}
          </Condition>
          <Condition name="shadcn/ui">
            CLI {shadcn.cli}, registry of <Day>{shadcn.registry}</Day>, documentation at commit{" "}
            <a href={`${shadcn.repository}/commit/${shadcn.commit}`} class="underline underline-offset-4">
              {shadcn.commit.slice(0, 8)}
            </a>
          </Condition>
          <Condition name="Versions" class="col-span-full">
            {Object.entries(versions)
              .map(([name, version]) => `${name} ${version}`)
              .join(", ")}
          </Condition>
        </dl>
        <ul class={notes}>
          <li>Each row is the same example, built once with our component and once with that of shadcn/ui. Our CLI installed ours, the CLI of shadcn/ui theirs.</li>
          {speed ? (
            <>
              <li>A time runs from the input until the first frame that shows the result is ready to paint. The table has the median of the first use, with the processor slowed {speed.conditions.slowdown} times.</li>
              <li>Faster and slower mean that the {speed.conditions.confidence * 100}% interval of the difference does not hold 0, and that the difference is at least {smallest} ms. Everything else is a tie.</li>
            </>
          ) : null}
        </ul>
        <details>
          <summary class="w-fit cursor-pointer rounded-sm outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50">How to read the numbers</summary>
          <ul class={[notes, "pt-3"]}>
            <li>A row has the script and the styles that the component adds to a page. What several components share counts in each row, but once in the totals of script and styles.</li>
            <li>
              React stands apart: {weight(react)} on each page of shadcn/ui. So do the base styles, which every page has: {weight(base.ours)}, shadcn/ui {weight(base.theirs)}.
            </li>
            <li>
              The HTML of all examples: {weight(together.html.ours)}, shadcn/ui {weight(together.html.theirs)}. Ours is larger in {htmlLarger === all ? `all ${all}` : `${htmlLarger} of ${all}`}. What opens, such as a dialog or a menu, is in our page while it is still closed.
            </li>
            <li>
              With the npm package, a site gets the styles of the components that it uses. Its whole stylesheet, base included, is {weight(npm.dialog)} with the dialog alone and {weight(npm.all)} with all examples. A site that still has the <code class="font-mono text-[0.9em]">@source</code> line of version 0.1.1 and before gets the styles of the whole package: {weight(npm.full)}.
            </li>
            {speed ? <li>The page of each component has the times of later uses and at full speed too. Painting itself is not in the times. With {comparisons.length} comparisons at {speed.conditions.confidence * 100}%, {byChance(comparisons.length, speed.conditions.confidence)} of them can be wrong by chance.</li> : null}
          </ul>
        </details>
      </div>
    </div>
  </section>
);
