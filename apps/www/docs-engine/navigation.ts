import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import type { NavGroup, NavPage, Page } from "./model";

interface Order {
  title?: string;
  pages: string[];
}

const link = /^\[(.+)\]\((.+)\)$/;
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1).replaceAll("-", " ");

const order = async (folder: string): Promise<Order> => {
  try {
    return JSON.parse(await readFile(join(folder, "meta.json"), "utf8")) as Order;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return { pages: [] };
    throw error;
  }
};

export async function navigation(root: string, pages: readonly Page[], fresh: ReadonlySet<string>): Promise<NavGroup[]> {
  const bySlug = new Map(pages.map((page) => [page.slug, page]));
  const { pages: names } = await order(root);
  const folders = (await readdir(root, { withFileTypes: true })).filter((entry) => entry.isDirectory()).map(({ name }) => name);
  const unknown = folders.filter((name) => !names.includes(name));
  if (unknown.length > 0) throw new Error(`${root}/meta.json leaves out ${unknown.join(", ")}`);

  const group = async (folder: string): Promise<NavGroup> => {
    const { title, pages: listed } = await order(join(root, folder));
    const prefix = folder.startsWith("(") ? "" : `${folder}/`;
    const entry = (name: string): NavPage[] => {
      const external = link.exec(name);
      if (external) return [{ title: external[1] ?? "", url: external[2] ?? "", fresh: false }];
      if (name.startsWith("!")) return [];
      const page = bySlug.get(name === "index" ? prefix.slice(0, -1) : prefix + name);
      if (!page) throw new Error(`${folder}/meta.json names ${name}, which is no page`);
      return [{ title: page.meta.title, url: page.url, fresh: fresh.has(page.slug) }];
    };
    const inside = pages.filter(({ slug }) => (prefix ? slug.startsWith(prefix) : !slug.includes("/") && !folders.includes(slug)));
    const named = new Set(["index", ...listed.map((name) => name.replace(/^!/, ""))]);
    const forgotten = folder === "changelog" ? [] : inside.filter(({ slug }) => !named.has(slug.slice(prefix.length) || "index"));
    if (forgotten.length > 0) throw new Error(`${folder}/meta.json leaves out ${forgotten.map(({ slug }) => slug).join(", ")}`);
    return { id: folder, title: title ?? capital(folder), pages: listed.flatMap(entry) };
  };

  return Promise.all(names.filter((name) => folders.includes(name)).map(group));
}
