import Slugger from "github-slugger";
import type { AlignType, Nodes, PhrasingContent, Root, RootContent } from "mdast";
import type { MdxJsxAttribute, MdxJsxExpressionAttribute } from "mdast-util-mdx-jsx";
import { toString } from "mdast-util-to-string";
import remarkFrontmatter from "remark-frontmatter";
import remarkGfm from "remark-gfm";
import remarkMdx from "remark-mdx";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { parse as parseYaml } from "yaml";
import { address } from "./address";
import { commands } from "./commands";
import { escape, highlight } from "./highlight";
import type { Body, Heading, Meta, Part, Value } from "./model";

export interface Source {
  code: string;
  file: string;
}

export interface Context {
  file: string;
  site: string;
  parts: ReadonlySet<string>;
  example(name: string): Promise<Source | undefined>;
  source(wanted: { name?: string | undefined; src?: string | undefined }): Promise<Source | undefined>;
}

export interface Document {
  meta: Meta;
  body: Body;
  toc: Heading[];
  text: string;
}

const parser = unified().use(remarkParse).use(remarkFrontmatter).use(remarkGfm).use(remarkMdx);
const collapsedPromptLines = 12;
const attributes: Record<string, string> = { className: "class", htmlFor: "for", tabIndex: "tabindex" };

const standsAlone = (node: PhrasingContent): boolean =>
  node.type === "mdxJsxTextElement" || node.type === "mdxTextExpression" || (node.type === "text" && node.value.trim() === "");

interface Estree {
  type: string;
  value?: unknown;
  body?: Estree[];
  expression?: Estree;
  elements?: Estree[];
  properties?: { key: Estree & { name?: string }; value: Estree }[];
  argument?: Estree;
  operator?: string;
  quasis?: { value: { cooked: string } }[];
  expressions?: Estree[];
}

export async function parse(raw: string, context: Context): Promise<Document> {
  const tree = parser.parse(raw) as Root;
  const slugger = new Slugger();
  const toc: Heading[] = [];
  const words: string[] = [];
  let meta: Meta | undefined;

  const fail = (node: { position?: Nodes["position"] }, message: string): never => {
    throw new Error(`${context.file}:${node.position?.start.line ?? 1}: ${message}`);
  };

  const literal = (node: Nodes, tree: Estree | undefined): Value => {
    if (tree?.type === "Literal") return tree.value as Value;
    if (tree?.type === "TemplateLiteral" && tree.expressions?.length === 0) return tree.quasis?.[0]?.value.cooked ?? "";
    if (tree?.type === "UnaryExpression" && tree.operator === "-") return -(literal(node, tree.argument) as number);
    if (tree?.type === "ArrayExpression") return (tree.elements ?? []).map((element) => literal(node, element));
    if (tree?.type === "ObjectExpression") {
      return Object.fromEntries((tree.properties ?? []).map(({ key, value }) => [String(key.name ?? key.value), literal(node, value)]));
    }
    return fail(node, "only strings, numbers, booleans, arrays and objects may stand in braces here");
  };

  const props = (node: Nodes, list: readonly (MdxJsxAttribute | MdxJsxExpressionAttribute)[]): Record<string, Value> => {
    const entries = list.map((attribute): [string, Value] => {
      if (attribute.type !== "mdxJsxAttribute") return fail(node, "a spread has no meaning in a document");
      const { name, value } = attribute;
      if (value === null || value === undefined) return [name, true];
      if (typeof value === "string") return [name, value];
      return [name, literal(node, (value.data?.estree as unknown as Estree | undefined)?.body?.[0]?.expression)];
    });
    return Object.fromEntries(entries);
  };

  const push = (out: (string | Part)[], items: Body): void => {
    for (const item of items) {
      if (typeof item === "string" && typeof out.at(-1) === "string") out[out.length - 1] += item;
      else if (item !== "") out.push(item);
    }
  };

  const all = async (nodes: readonly Nodes[], tight = false): Promise<Body> => {
    const out: (string | Part)[] = [];
    for (const node of nodes) push(out, await one(node, tight));
    return out;
  };

  const wrap = async (open: string, nodes: readonly Nodes[], close: string, tight = false): Promise<Body> => {
    const out: (string | Part)[] = [open];
    push(out, await all(nodes, tight));
    push(out, [close]);
    return out;
  };

  const inline = async (nodes: readonly PhrasingContent[]): Promise<string> => {
    const html = await all(nodes);
    return html.map((item) => (typeof item === "string" ? item : "")).join("");
  };

  const code = async (value: string, language: string, info: string): Promise<Body> => {
    const title = /title="([^"]*)"/.exec(info)?.[1];
    const lines = new Set<number>();
    for (const [, list = ""] of info.matchAll(/(?:^|\s)\{([\d,\s-]+)\}/g)) {
      for (const range of list.split(",")) {
        const [from = 0, to = from] = range.split("-").map(Number);
        for (let line = from; line <= to; line += 1) lines.add(line);
      }
    }
    const marked = [...info.replace(/title="[^"]*"/, "").matchAll(/(?:^|\s)\/((?:[^/\\]|\\.|\/(?!\s|$))+)\/(?=\s|$)/g)].map(([, word = ""]) => word);
    const prompt = /(^|\s)prompt(\s|$)/.test(info);
    const packages = commands(value);
    if (packages && !title) return [{ part: "PackageCommand", props: { ...packages }, children: [] }];
    return [
      {
        part: "CodeBlock",
        props: {
          language,
          ...(title ? { title } : {}),
          numbers: info.includes("showLineNumbers"),
          prompt,
          collapsible: /\bcollapsible\b/.test(info) || (prompt && value.split("\n").length > collapsedPromptLines),
          html: await highlight({ code: value, language, lines, words: marked }),
        },
        children: [],
      },
    ];
  };

  const element = async (node: Extract<Nodes, { type: "mdxJsxFlowElement" | "mdxJsxTextElement" }>): Promise<Body> => {
    const name = node.name ?? "";
    const given = props(node, node.attributes);
    if (name === "") return all(node.children);
    if (/^[a-z]/.test(name)) {
      const list = Object.entries(given)
        .filter(([, value]) => value !== false && value !== null)
        .map(([key, value]) => {
          const text = key === "href" ? address(String(value)) : String(value);
          return value === true ? ` ${attributes[key] ?? key}` : ` ${attributes[key] ?? key}="${escape(text)}"`;
        });
      const open = `<${name}${list.join("")}>`;
      return ["br", "img", "hr", "input"].includes(name) ? [open] : wrap(open, node.children, `</${name}>`);
    }
    if (!context.parts.has(name)) return fail(node, `there is no part called ${name}`);
    if (typeof given["href"] === "string") given["href"] = address(given["href"]);
    if (name === "ComponentPreview" && given["type"] !== "block") {
      const example = await context.example(String(given["name"]));
      if (example && given["hideCode"] !== true) given["html"] = await highlight({ code: example.code.trimEnd(), language: "tsx", palette: "source" });
    }
    if (name === "ComponentSource") {
      const file = await context.source({ name: given["name"] as string | undefined, src: given["src"] as string | undefined });
      if (!file) return [`<p>The source of <code>${escape(String(given["name"] ?? given["src"]))}</code> is not here yet.</p>`];
      const language = String(given["language"] ?? file.file.split(".").at(-1));
      return [{ part: name, props: { ...given, language, html: await highlight({ code: file.code.trimEnd(), language, palette: "source" }) }, children: [] }];
    }
    return [{ part: name, props: given, children: await all(node.children) }];
  };

  const cells = async (tag: "td" | "th", row: Extract<Nodes, { type: "tableRow" }>, align: readonly AlignType[]): Promise<Body> => {
    const out: (string | Part)[] = ["<tr>"];
    for (const [index, cell] of row.children.entries()) {
      const side = align[index];
      push(out, await wrap(`<${tag}${side ? ` align="${side}"` : ""}>`, cell.children, `</${tag}>`));
    }
    push(out, ["</tr>"]);
    return out;
  };

  const one = async (node: Nodes, tight: boolean): Promise<Body> => {
    switch (node.type) {
      case "yaml": {
        meta = parseYaml(node.value) as Meta;
        return [];
      }
      case "text":
        words.push(node.value);
        return [escape(node.value)];
      case "paragraph":
        words.push("\n");
        return tight || node.children.every(standsAlone) ? all(node.children) : wrap("<p>", node.children, "</p>");
      case "heading": {
        const title = toString(node);
        const id = slugger.slug(title);
        words.push("\n");
        if (node.depth > 1 && node.depth < 5) toc.push({ id, depth: node.depth, title: await inline(node.children) });
        return wrap(
          `<h${node.depth} id="${id}"><a class="group no-underline" href="#${id}"><span class="underline-offset-4 group-hover:underline">`,
          node.children,
          `</span><span aria-hidden="true" class="ml-2 text-muted-foreground opacity-0 group-hover:opacity-100">#</span></a></h${node.depth}>`,
        );
      }
      case "strong":
        return wrap("<strong>", node.children, "</strong>");
      case "emphasis":
        return wrap("<em>", node.children, "</em>");
      case "delete":
        return wrap("<del>", node.children, "</del>");
      case "inlineCode":
        words.push(node.value);
        return [`<code>${escape(node.value)}</code>`];
      case "break":
        return ["<br>"];
      case "thematicBreak":
        return ["<hr>"];
      case "blockquote":
        return wrap("<blockquote>", node.children, "</blockquote>");
      case "link":
        return wrap(`<a href="${escape(address(node.url))}"${node.title ? ` title="${escape(node.title)}"` : ""}>`, node.children, "</a>");
      case "image":
        return [`<img src="${escape(node.url)}" alt="${escape(node.alt ?? "")}" loading="lazy">`];
      case "list": {
        const tag = node.ordered ? "ol" : "ul";
        const tasks = node.children.some(({ checked }) => typeof checked === "boolean");
        const start = node.ordered && typeof node.start === "number" && node.start !== 1 ? ` start="${node.start}"` : "";
        const loose = node.spread === true || node.children.some(({ spread }) => spread);
        const out: (string | Part)[] = [`<${tag}${start}${tasks ? ' class="contains-task-list"' : ""}>`];
        for (const item of node.children) {
          const task = typeof item.checked === "boolean";
          const box = task ? `<input type="checkbox" disabled${item.checked ? " checked" : ""}> ` : "";
          push(out, await wrap(`<li${task ? ' class="task-list-item"' : ""}>${box}`, item.children, "</li>", !loose));
        }
        push(out, [`</${tag}>`]);
        return out;
      }
      case "table": {
        const [head, ...rows] = node.children;
        const align = node.align ?? [];
        const out: (string | Part)[] = ['<div class="typeset-scroll scroll-fade-x scrollbar-none *:[table]:w-full"><table><thead>'];
        if (head) push(out, await cells("th", head, align));
        push(out, ["</thead><tbody>"]);
        for (const row of rows) push(out, await cells("td", row, align));
        push(out, ["</tbody></table></div>"]);
        return out;
      }
      case "code":
        return code(node.value, node.lang ?? "text", node.meta ?? "");
      case "mdxJsxFlowElement":
      case "mdxJsxTextElement":
        return element(node);
      case "mdxFlowExpression":
      case "mdxTextExpression": {
        const program = (node.data?.estree as unknown as Estree | undefined)?.body?.[0]?.expression;
        return program ? [escape(String(literal(node, program)))] : [];
      }
      default:
        return fail(node, `${node.type} is not supported in a document`);
    }
  };

  const body = await all(tree.children as RootContent[]);
  if (!meta?.title || !meta.description) throw new Error(`${context.file}: a document needs a title and a description`);
  const text = words.join(" ").replace(/\s+/g, " ").trim();
  return { meta, body, toc, text };
}
