import { raw } from "statosphere";
import { type Language, languages, Translation } from "../../src/lib/language";
import { examples } from "docs:examples";
import { MarkdownCopy } from "../copy";
import { CopyButton } from "./code";
import { IconInfoCircle } from "@statosphere/ui/icons/tabler";

export interface PreviewProps {
  name: string;
  html?: string;
  type?: "block" | "component" | "example";
  align?: "center" | "start" | "end";
  direction?: "ltr" | "rtl";
  className?: string;
  previewClassName?: string;
  caption?: string;
  hideCode?: boolean;
  chromeLessOnMobile?: boolean;
}

function Stage({ name, align = "center", chromeLessOnMobile = false, previewClassName }: PreviewProps) {
  const Example = examples[name];
  return (
    <div
      data-preview={name in examples ? name : undefined}
      data-align={align}
      data-chromeless={chromeLessOnMobile}
      class={[
        "preview relative flex w-full justify-center data-[align=center]:items-center data-[align=end]:items-start data-[align=start]:items-start data-[chromeless]:h-auto data-[chromeless]:p-0 sm:data-[align=end]:items-end",
        previewClassName?.includes("h-") ? undefined : "min-h-72",
        /(^|\s)p-\d/.test(previewClassName ?? "") ? undefined : "p-10",
        previewClassName,
      ]}
    >
      {Example ? <Example /> : <p class="text-sm text-muted-foreground">The example {name} is not here yet.</p>}
    </div>
  );
}

function Translated(props: PreviewProps) {
  let language = $state<Language>("ar");
  return (
    <div>
      <div class="flex h-16 items-center border-b px-4">
        <select
          aria-label="Language"
          class="h-8 w-36 rounded-md border border-input bg-transparent px-2 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          value={language}
          onChange={(event) => (language = event.currentTarget.value as Language)}
        >
          {languages.map(({ value, label }) => (
            <option value={value}>{label}</option>
          ))}
        </select>
        <p class="ml-auto flex items-center gap-2 text-xs text-muted-foreground [&_svg]:size-4">
          <IconInfoCircle /> Translated by a machine, as a demonstration.
        </p>
      </div>
      {languages.map(({ value, dir }) => (
        <div data-slot="preview" dir={dir} lang={value} data-lang={value} hidden={language !== value}>
          <Translation.Provider value={{ language: value, dir }}>
            <Stage {...props} />
          </Translation.Provider>
        </div>
      ))}
    </div>
  );
}

const linesInSight = 5;

function split(html: string) {
  const starts = [...html.matchAll(/<span data-line/g)].map(({ index }) => index);
  const at = starts[linesInSight] ?? html.length;
  return { sight: html.slice(0, at), rest: html.slice(at) };
}

const viewer =
  "relative z-10 inline-flex h-8 cursor-pointer items-center rounded-lg border bg-background px-3 text-sm font-medium text-foreground hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50";

const Code = ({ sight, rest, copy }: { sight: string; rest: string; copy: string | null }) => (
  <div
    data-slot="code"
    data-code
    data-state="closed"
    class="group/code relative overflow-hidden [&_[data-slot=copy-button]]:right-4 data-[state=closed]:[&_[data-slot=copy-button]]:hidden"
  >
    <figure data-rehype-pretty-code-figure data-not-typeset class="m-0! rounded-t-none! border-t!">
      <CopyButton />
      <pre
        tabindex={0}
        data-language="tsx"
        class="no-scrollbar max-h-72 min-w-0 overflow-auto overscroll-contain py-3.5 outline-none group-data-[state=closed]/code:max-h-27 group-data-[state=closed]/code:overflow-hidden group-data-[state=closed]/code:[contain-intrinsic-block-size:auto_6.75rem] group-data-[state=closed]/code:[content-visibility:auto]"
      >
        <code data-line-numbers>
          {raw(sight)}
          {rest ? <template data-code-rest>{raw(rest)}</template> : null}
        </code>
      </pre>
    </figure>
    <div data-code-cover class="absolute inset-0 hidden items-center justify-center bg-linear-to-t from-code via-code/60 to-transparent pb-4 group-data-[state=closed]/code:flex">
      <button type="button" data-code-open class={viewer}>
        View Code
      </button>
    </div>
    {rest && copy ? (
      <noscript class="flex justify-center bg-code pb-4">
        <a href={copy} class={viewer}>
          View the whole code
        </a>
      </noscript>
    ) : null}
  </div>
);

export function ComponentPreview(props: PreviewProps) {
  const copy = $use(MarkdownCopy);
  const { name, html, type, direction = "ltr", className, caption, hideCode = false } = props;
  const content =
    type === "block" ? (
      <div data-not-typeset class="relative mt-6 aspect-[4/2.5] w-full overflow-hidden rounded-2xl border md:-mx-1">
        <iframe data-preview={name} src={`/view/vega/${name}/`} title={name} loading="lazy" class="absolute inset-0 h-full w-[1600px] max-w-none bg-background" />
      </div>
    ) : (
      <div data-slot="component-preview" data-not-typeset class={["group relative mt-4 mb-12 flex flex-col overflow-hidden rounded-2xl border", className]}>
        {direction === "rtl" ? (
          <Translated {...props} />
        ) : (
          <div data-slot="preview" dir="ltr">
            <Stage {...props} />
          </div>
        )}
        {html && !hideCode ? <Code {...split(html)} copy={copy} /> : null}
      </div>
    );
  return caption ? (
    <figure data-hide-code={hideCode} class="flex flex-col data-[hide-code]:gap-4">
      {content}
      <figcaption class="-mt-8 text-center text-sm text-muted-foreground data-[hide-code]:mt-0">{caption}</figcaption>
    </figure>
  ) : (
    content
  );
}
