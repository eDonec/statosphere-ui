import type { Children } from "statosphere";
import type { Speed, Turn } from "../../../../bench/src/speed/shape";
import { type Compared, larger, speed } from "./data";
import { time, weight } from "./format";
import { base, type Pair, react } from "./sizes";
import { headline, isMeasured, losses } from "./speed";

const Fact = ({ name, ours, theirs, children }: { name: string; ours: string; theirs: string; children?: Children }) => (
  <div>
    <dt class="text-muted-foreground">{name}</dt>
    <dd class="tabular-nums">
      <span class="font-medium">{ours}</span>
      <span class="text-muted-foreground">, shadcn/ui {theirs}</span>
      {children}
    </dd>
  </div>
);

const turns: readonly (readonly [Speed, Turn, string])[] = [
  ["slowed", "first", "Slowed, first use"],
  ["slowed", "later", "Slowed, later uses"],
  ["full", "first", "Full speed, first use"],
  ["full", "later", "Full speed, later uses"],
];

const Numbers = ({ name, more, heads, children }: { name: string; more?: string; heads: readonly string[]; children: Children }) => (
  <div>
    <p class="pb-1">
      <span class="font-medium">{name}</span>
      {more ? <span class="text-muted-foreground"> {more}</span> : null}
    </p>
    <div role="region" tabindex={0} aria-label={name} class="overflow-x-auto outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
      <table aria-label={name} class="w-full text-start whitespace-nowrap tabular-nums [&_td]:py-1 [&_td]:pe-3 sm:[&_td]:pe-4 [&_th]:py-1 [&_th]:pe-3 [&_th]:text-start [&_th]:font-normal sm:[&_th]:pe-4 max-sm:[&_tbody_th]:min-w-21 max-sm:[&_tbody_th]:whitespace-normal">
        <thead class="border-b text-muted-foreground">
          <tr>
            {heads.map((head) => (
              <th scope="col">{head}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  </div>
);

const Size = ({ name, ours, theirs }: Pair & { name: string }) => (
  <tr>
    <th scope="row">{name}</th>
    <td>{weight(ours)}</td>
    <td>{weight(theirs)}</td>
  </tr>
);

const All = ({ row }: { row: Compared }) => {
  const lost = losses(row.speed);
  return (
    <details>
      <summary class="w-fit cursor-pointer rounded-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50">
        All numbers{lost ? <span class="font-medium text-foreground">, {lost}</span> : null}
      </summary>
      <div class="clear-both flex flex-col gap-4 pt-3">
        <Numbers name="Sizes" more="of the same example on both sides, with gzip" heads={["Part", "StatoSphere UI", "shadcn/ui"]}>
          <Size name="Script" {...row.script} />
          <Size name="Styles" {...row.style} />
          <Size name="HTML" {...row.html} />
          <Size name="React" ours={0} theirs={react} />
          <Size name="Base styles" {...base} />
          <Size name="Whole page" {...row.page} />
        </Numbers>
        {isMeasured(row.speed)
          ? row.speed.interactions.map(({ action, input, note, results }) => (
              <Numbers name={action} more={`(${input})${note ? `. ${note}` : ""}`} heads={["Median", "StatoSphere UI", "shadcn/ui", "Ours is", `Difference, ${speed!.conditions.confidence * 100}% interval`]}>
                {turns.map(([rate, turn, label]) => {
                  const { ours, theirs, difference, verdict } = results[rate][turn];
                  return (
                    <tr>
                      <th scope="row">{label}</th>
                      <td>{time(ours.median)}</td>
                      <td>{time(theirs.median)}</td>
                      <td class={verdict === "slower" ? "font-medium" : undefined}>{verdict === "tie" ? "a tie" : verdict}</td>
                      <td>{`${time(difference.low)} to ${time(difference.high)}`}</td>
                    </tr>
                  );
                })}
              </Numbers>
            ))
          : null}
        {row.speed && "none" in row.speed ? <p class="text-muted-foreground">No time measured: {row.speed.none}</p> : null}
      </div>
    </details>
  );
};

export const Strip = ({ row }: { row: Compared }) => {
  const main = isMeasured(row.speed) ? row.speed.interactions[0] : undefined;
  const result = main && headline(main);
  return (
    <section aria-label="Compared with shadcn/ui" id="compared" data-slot="compared" class="mt-3 scroll-mt-20 rounded-lg border px-3 py-2 text-[0.8rem]">
      <dl class="mb-2 flex flex-wrap gap-x-6 gap-y-2">
        <Fact name="Script" ours={weight(row.script.ours)} theirs={weight(row.script.theirs)}>
          {larger(row.script) ? <span class="text-muted-foreground"> (larger)</span> : null}
        </Fact>
        <Fact name="Styles" ours={weight(row.style.ours)} theirs={weight(row.style.theirs)}>
          {larger(row.style) ? <span class="text-muted-foreground"> (larger)</span> : null}
        </Fact>
        {main && result ? (
          <Fact name={main.action} ours={time(result.ours.median)} theirs={time(result.theirs.median)}>
            <span class="text-muted-foreground"> ({result.verdict})</span>
          </Fact>
        ) : null}
      </dl>
      <a href="/#benchmark" class="float-end text-muted-foreground underline underline-offset-4 hover:text-foreground">
        How we measure
      </a>
      <All row={row} />
    </section>
  );
};
