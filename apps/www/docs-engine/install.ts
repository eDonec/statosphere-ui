import type { Context } from "./mdx";

const homes: readonly (readonly [RegExp, string])[] = [
  [/"\.\.\/lib\/slot"/g, '"@statosphere/ui/slot"'],
  [/"\.\.\/icons\/icon"/g, '"@statosphere/ui/icons"'],
  [/"\.\.\/behaviours\/([\w-]+)\.client"/g, '"@statosphere/ui/behaviours/$1"'],
  [/"\.\.\/(lib|icons|hooks|charts)\/([\w/-]+)"/g, '"@statosphere/ui/$1/$2"'],
  [/"\.\.\/styles\/([\w.-]+)"/g, '"@statosphere/ui/styles/$1"'],
  [/"\.\/([\w-]+)"/g, '"@/components/ui/$1"'],
];

export const published = (code: string): string => homes.reduce((text, [from, to]) => text.replace(from, to), code);

const titled = (name: string): string => name.replace(/(^|-)(\w)/g, (_, dash: string, letter: string) => (dash ? " " : "") + letter.toUpperCase());

const tabs = (name: string, code: string): string => {
  const built = [...new Set([...code.matchAll(/"@\/components\/ui\/([\w-]+)"/g)].map(([, other]) => other as string))];
  const first = /export (?:function|const) ([A-Z]\w*)/.exec(code)?.[1] ?? titled(name).replaceAll(" ", "");
  const needs = built.length > 0 ? `<Step>Add the components it is built on: ${built.map((other) => `[${titled(other)}](/docs/components/${other})`).join(", ")}.</Step>\n\n` : "";
  return `<CodeTabs>

<TabsList>
  <TabsTrigger value="cli">Command</TabsTrigger>
  <TabsTrigger value="package">Package</TabsTrigger>
  <TabsTrigger value="manual">Manual</TabsTrigger>
</TabsList>
<TabsContent value="cli">

\`\`\`bash
npx @statosphere/ui-cli@latest add ${name}
\`\`\`

</TabsContent>

<TabsContent value="package">

\`\`\`bash
npm install @statosphere/ui
\`\`\`

Then import it from the package. There is nothing to copy.

\`\`\`tsx
import { ${first} } from "@statosphere/ui/${name}"
\`\`\`

The examples on this page import from \`@/components/ui/…\`, where the CLI puts the files. With the package, write \`@statosphere/ui/…\` instead.

</TabsContent>

<TabsContent value="manual">

<Steps className="mb-0 pt-2">

<Step>Install the package, for the small helpers that the component imports:</Step>

\`\`\`bash
npm install @statosphere/ui
\`\`\`

${needs}<Step>Copy and paste the following code into your project.</Step>

<ComponentSource name="${name}" title="components/ui/${name}.tsx" />

<Step>Update the import paths to match your project setup.</Step>

</Steps>

</TabsContent>

</CodeTabs>`;
};

export const install = async (raw: string, context: Context): Promise<string> => {
  let text = raw;
  for (const [whole, name] of raw.matchAll(/^<Install name="([\w-]+)" \/>$/gm)) {
    const source = await context.source({ name: name as string });
    text = text.replace(whole, () => tabs(name as string, source?.code ?? ""));
  }
  return text;
};
