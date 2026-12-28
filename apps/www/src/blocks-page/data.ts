import { readdir, readFile } from "node:fs/promises";
import { highlight } from "../../docs-engine/highlight";
import { blocks } from "../blocks";
import { asInstalled } from "./source";

interface Details {
  title: string;
  description: string;
  page: string;
  categories: string[];
  meta?: { iframeHeight?: string };
}

export interface BlockFile {
  target: string;
  language: string;
  html: string;
}

export interface Block {
  name: string;
  description: string;
  categories: string[];
  height: string;
  files: BlockFile[];
}

export interface Branch {
  name: string;
  target?: string;
  children: Branch[];
}

export const viewStyle = "vega";

export const categories = [
  { name: "Sidebar", slug: "sidebar", hidden: false },
  { name: "Dashboard", slug: "dashboard", hidden: true },
  { name: "Authentication", slug: "authentication", hidden: true },
  { name: "Login", slug: "login", hidden: false },
  { name: "Signup", slug: "signup", hidden: false },
];

const folder = "src/blocks";

const targetOf = (file: string, page: string): string => {
  if (file === "page.tsx") return `src/pages/${page}.tsx`;
  return file.includes("/") ? `src/${file}` : `src/data/${file}`;
};

const load = async (name: string): Promise<Block> => {
  const { description, categories: kinds, page, meta }: Details = JSON.parse(await readFile(`${folder}/${name}/block.json`, "utf8"));
  const names = (await readdir(`${folder}/${name}`, { recursive: true })).map((file) => file.replaceAll("\\", "/")).filter((file) => /\.\w+$/.test(file) && file !== "block.json");
  names.sort((a, b) => Number(b === "page.tsx") - Number(a === "page.tsx") || (a < b ? -1 : 1));
  const files = names.map(async (file): Promise<BlockFile> => {
    const language = file.slice(file.lastIndexOf(".") + 1);
    const code = await readFile(`${folder}/${name}/${file}`, "utf8");
    return { target: targetOf(file, page), language, html: await highlight({ code: asInstalled(code), language, palette: "source" }) };
  });
  return { name, description, categories: kinds, height: meta?.iframeHeight ?? "930px", files: await Promise.all(files) };
};

const loaded = new Map<string, Promise<Block>>();

export const block = (name: string): Promise<Block> => {
  const known = loaded.get(name) ?? load(name);
  loaded.set(name, known);
  return known;
};

export const inCategory = async (slug: string): Promise<Block[]> => (await Promise.all(Object.keys(blocks).map(block))).filter((entry) => entry.categories.includes(slug));

export const tree = (files: readonly BlockFile[]): Branch[] => {
  const root: Branch[] = [];
  for (const { target } of files) {
    let level = root;
    const parts = target.split("/");
    for (const [index, name] of parts.entries()) {
      const last = index === parts.length - 1;
      let branch = level.find((entry) => entry.name === name);
      if (!branch) {
        branch = { name, ...(last && { target }), children: [] };
        level.push(branch);
      }
      level = branch.children;
    }
  }
  return root;
};
