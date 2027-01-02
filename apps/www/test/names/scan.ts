import { readdirSync, readFileSync } from "node:fs";
import { matchesGlob } from "node:path";
import { handles, names as people } from "../../../../parity/cast.ts";
import allowed from "./allowed.json" with { type: "json" };

export interface Page {
  path: string;
  text: string;
}

export interface Finding {
  path: string;
  name: string;
  around: string;
}

interface Permit {
  in: string;
  what: string;
  why: string;
}

const products = ["shadcn", "radix", "base[- ]ui", "vercel", "next\\.?js", "react", "lucide", "recharts", "tanstack", "sonner", "vaul", "cmdk", "embla", "openai", "chatgpt", "davinci", "gpt-3", "unsplash", "netflix", "uber technologies", "whole foods", "blue bottle", "stripe", "evil corp", "leerob", "emilkowalski", "acme\\.com", "company\\.com"];
const everyone = [...Object.keys(people), ...Object.keys(handles).filter((handle) => handle !== "shadcn")].map((name) => name.replace(/[.']/g, "\\$&").replaceAll(" ", "\\s+"));
const NAME = new RegExp(`(?<![a-z])(?:${[...products, ...everyone].join("|")})(?![a-z])`, "gi");
const HOST = /(?:https?:)?\/\/((?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/[\w.-]+)?)/gi;
const PICTURE = /\.(?:png|jpe?g|webp|avif|ico|woff2)$/;
const entities: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

const decoded = (text: string) =>
  text.replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (whole, hex?: string, decimal?: string, name?: string) =>
    name ? (entities[name] ?? whole) : String.fromCodePoint(hex ? Number.parseInt(hex, 16) : Number(decimal)),
  );

const said = (html: string) =>
  decoded(html.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ");

const readings = ({ path, text }: Page) => [path, ...(path.endsWith(".html") ? [said(text), decoded(text)] : [text])];

const nameOf = (host: string) => {
  const [domain, first] = host.toLowerCase().split("/") as [string, string?];
  return domain === "github.com" && first ? `${domain}/${first}` : domain;
};

export function* site(folder: string): Generator<Page> {
  for (const entry of readdirSync(folder, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || PICTURE.test(entry.name)) continue;
    const file = `${entry.parentPath}/${entry.name}`;
    yield { path: file.slice(folder.length).replaceAll("\\", "/"), text: readFileSync(file, "utf8") };
  }
}

export function scan(pages: Iterable<Page>, { names, hosts }: { names: Permit[]; hosts: Permit[] } = allowed): { findings: Finding[]; unused: Permit[] } {
  const used = new Set<Permit>();
  const phrases = names.map((permit) => ({ permit, what: new RegExp(permit.what, "gi") }));
  const findings: Finding[] = [];
  for (const page of pages) {
    const here = (permit: Permit) => matchesGlob(page.path, permit.in);
    const near = phrases.filter(({ permit }) => here(permit));
    const open = hosts.filter(here);
    for (const text of readings(page)) {
      const report = (name: string, index: number) => findings.push({ path: page.path, name, around: text.slice(Math.max(0, index - 40), index + name.length + 40) });
      const found = [...text.matchAll(NAME)];
      const covers = found.length === 0 ? [] : near.flatMap(({ permit, what }) => [...text.matchAll(what)].map(({ index, 0: { length } }) => ({ permit, from: index, to: index + length })));
      for (const { index, 0: name } of found) {
        const cover = covers.find(({ from, to }) => from <= index && index + name.length <= to);
        if (cover) used.add(cover.permit);
        else report(name, index);
      }
      for (const { index, 1: host } of text.matchAll(HOST)) {
        const name = nameOf(host!);
        if (/(?:^|\.)example\.com$/.test(name)) continue;
        const permit = open.find(({ what }) => what === name);
        if (permit) used.add(permit);
        else report(host!, index);
      }
    }
  }
  return { findings, unused: [...names, ...hosts].filter((permit) => !used.has(permit)) };
}
