import { FONT_DEFINITIONS } from "@statosphere/ui/themes/font-definitions";
import { type Params, widthOf } from "./params";

export interface Code {
  install: string;
  imports: string;
  preset: string;
  usage: string;
  prompt: string;
}

const site = "https://ui.statosphere.dev";

export const importTypeset = `@import "tailwindcss" source("./");\n@import "./typeset.css";`;

export function codeOf({ body, heading, mono, scale, leading, flow, measure, item }: Params): Code {
  const head = heading === "inherit" ? body : heading;
  const picked = [...new Set([body, head, mono])].map((name) => FONT_DEFINITIONS.find((font) => font.name === name)!);
  const name = `typeset-${item}`;
  const install = `npm install ${picked.map(({ dependency }) => dependency).join(" ")}`;
  const imports = `/* styles.css */
${picked.map(({ dependency }) => `@import "${dependency}";`).join("\n")}

:root {
${picked.map((font) => `  --font-${font.name}: ${font.family};`).join("\n")}
}`;
  const rule = `.${name} {
  --typeset-font-body: var(--font-${body});
  --typeset-font-heading: var(--font-${head});
  --typeset-font-mono: var(--font-${mono});
  --typeset-size: ${scale}px;
  --typeset-leading: ${leading};
  --typeset-flow: ${flow};
}`;
  const usage = `<div class="typeset ${name} max-w-[${widthOf(measure)}]">
  {content}
</div>`;

  return {
    install,
    imports,
    preset: `/* styles.css */\n${importTypeset}\n\n${rule}`,
    usage,
    prompt: `Install the typeset stylesheet of StatoSphere UI in this StatoSphere project.

Typeset is a single stylesheet that styles rendered markdown: wrap the output in a \`typeset\` container and everything inside (headings, lists, tables, code, blockquotes, math) is styled. Everything outside is untouched.

1. Download ${site}/typeset.css and save it as typeset.css next to the project's main CSS file (where Tailwind is imported). If the file already exists, replace it with the downloaded copy.

2. Import it in the main CSS file, after the Tailwind import:

@import "./typeset.css";

3. Install the fonts:

${install}

Then import them in the main CSS file:

${imports}

4. Add this preset to the main CSS file, after the typeset import. If a class named .${name} already exists, update its values in place. Leave any other typeset-* presets untouched: they are separate surfaces:

${rule}

5. Do not apply the class anywhere yet. Search the project for surfaces that render markdown or rich content: raw() with parsed markdown, MDX components, prose classes, CMS content renderers. Present the candidates you find as a short list and ask the user which surface should use typeset. Then wrap only the surface they pick:

${usage}

If the picked surface already has its own typography (a prose class, styled markdown components), list those styles and let the user decide what to remove before wrapping.

Notes:

- To exclude an embedded component from typeset styles, add the not-typeset class or the data-not-typeset attribute to it.
- Verify on the surface the user picked: headings, lists, tables, and code inside the container should be styled with no classes on the content itself.
- Docs: ${site}/docs/typeset/`,
  };
}
