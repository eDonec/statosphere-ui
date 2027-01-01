import assert from "node:assert/strict";
import { test } from "node:test";
import { address } from "../address";
import { carry } from "../carry";
import { commands } from "../commands";
import { install, published } from "../install";
import { markdown } from "../markdown";
import { type Context, parse } from "../mdx";
import type { Part } from "../model";

const code = 'import { cn } from "../lib/cn";\nimport { Slot } from "../lib/slot";\nimport { Button } from "./button";\n\nexport function Demo() {\n  return <Button />;\n}\n';

const context: Context = {
  file: "demo.mdx",
  site: "https://example.com",
  parts: new Set(["Callout", "ComponentPreview", "ComponentSource", "PackageCommand", "CodeBlock"]),
  example: (name) => Promise.resolve(name === "demo" ? { code, file: "src/examples/demo.tsx" } : undefined),
  source: () => Promise.resolve({ code: published(code), file: "packages/ui/src/ui/demo.tsx" }),
};

const page = (body: string) => parse(`---\ntitle: Demo\ndescription: A page.\n---\n\n${body}\n`, context);
const html = async (body: string) => (await page(body)).body.filter((piece) => typeof piece === "string").join("");
const parts = async (body: string) => (await page(body)).body.filter((piece): piece is Part => typeof piece !== "string");

test("a page has its front matter, its headings and unique anchors", async () => {
  const { meta, toc } = await page("## Usage\n\n### Usage\n\n#### `code` here");
  assert.deepEqual(meta, { title: "Demo", description: "A page." });
  assert.deepEqual(toc.map(({ id, depth }) => [id, depth]), [["usage", 2], ["usage-1", 3], ["code-here", 4]]);
});

test("a page without a title or a description is refused", async () => {
  await assert.rejects(parse("---\ntitle: Demo\n---\n\nText", context), /title and a description/);
});

test("text is escaped", async () => {
  assert.match(await html("a \\< b & c"), /a &lt; b &amp; c/);
});

test("a part keeps plain values and refuses what has to be computed", async () => {
  const [callout] = await parts('<Callout title="Note" open level={2}>\n\nText\n\n</Callout>');
  assert.deepEqual([callout?.part, callout?.props], ["Callout", { title: "Note", open: true, level: 2 }]);
  await assert.rejects(page("<Callout level={1 + 1} />"), /demo\.mdx:6/);
  await assert.rejects(page("<Nothing />"), /no part called Nothing/);
});

test("a preview carries the source of its example", async () => {
  const [preview] = await parts('<ComponentPreview name="demo" />');
  assert.match(String(preview?.props["html"]), /Demo/);
});

test("addresses end in a slash and name no base", () => {
  assert.equal(address("/docs/cli#init"), "/docs/cli/#init");
  assert.equal(address("/docs/components/base/button"), "/docs/components/button/");
  assert.equal(address("/llms.txt"), "/llms.txt");
  assert.equal(address("https://example.com/a"), "https://example.com/a");
});

test("a command is written for each package manager", () => {
  assert.deepEqual(commands("npx stato-ui add button"), {
    npm: "npx stato-ui add button",
    yarn: "yarn dlx stato-ui add button",
    pnpm: "pnpm dlx stato-ui add button",
    bun: "bunx --bun stato-ui add button",
  });
  assert.deepEqual(commands("npx create-stato-site@latest site --style tailwind"), {
    npm: "npx create-stato-site@latest site --style tailwind",
    yarn: "npx create-stato-site@latest site --style tailwind --pm yarn",
    pnpm: "pnpm create stato-site@latest site --style tailwind",
    bun: "bunx --bun create-stato-site@latest site --style tailwind",
  });
  assert.deepEqual(commands("npx statosphere check\nnpm run build --prefix site\nnpm run build"), {
    npm: "npx statosphere check\nnpm run build --prefix site\nnpm run build",
    yarn: "yarn statosphere check\nyarn --cwd site build\nyarn build",
    pnpm: "pnpm exec statosphere check\npnpm --dir site build\npnpm build",
    bun: "bunx statosphere check\nbun run --cwd site build\nbun run build",
  });
  assert.equal(commands("git status"), undefined);
});

test("a component is shown with imports that work outside the package", async () => {
  const text = await install('<Install name="demo" />', context);
  assert.match(text, /add demo/);
  assert.match(text, /import \{ Demo \} from "@statosphere\/ui\/demo"/);
  assert.match(text, /\[Button\]\(\/docs\/components\/button\)/);
  assert.match(published(code), /"@statosphere\/ui\/lib\/cn".*"@statosphere\/ui\/slot".*"@\/components\/ui\/button"/s);
});

test("an example is shown with its avatars in the code, so that a copy builds without our files", async () => {
  const source = 'import {\n  Avatar,\n} from "@/components/ui/avatar";\n\nconst team = [{ avatar: "/avatars/mei.svg" }];\n\nexport default () => <img src="/avatars/amira.svg" alt="" />;\n';
  const shown = await carry(source, (path) => Promise.resolve(`<svg id="${path}" fill="#fff"/>\n`));
  assert.equal(
    shown,
    'import {\n  Avatar,\n} from "@/components/ui/avatar";\n\nconst meiPicture =\n  "data:image/svg+xml,%3Csvg id=\'/avatars/mei.svg\' fill=\'%23fff\'/%3E";\nconst amiraPicture =\n  "data:image/svg+xml,%3Csvg id=\'/avatars/amira.svg\' fill=\'%23fff\'/%3E";\n\nconst team = [{ avatar: meiPicture }];\n\nexport default () => <img src={amiraPicture} alt="" />;\n',
  );
  assert.equal(await carry(code, () => Promise.reject(new Error("no picture"))), code);
});

test("the Markdown copy has the code in place of the parts and whole addresses", async () => {
  const text = await markdown('See [the CLI](/docs/cli).\n\n<ComponentPreview name="demo" />', context);
  assert.match(text, /\(https:\/\/example\.com\/docs\/cli\/\)/);
  assert.match(text, /```tsx\nimport/);
});
