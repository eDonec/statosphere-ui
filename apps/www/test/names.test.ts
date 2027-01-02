import { fileURLToPath } from "node:url";
import { expect, test } from "@playwright/test";
import { type Finding, scan, site } from "./names/scan";

const dist = fileURLToPath(new URL("../dist", import.meta.url));
const list = (findings: Finding[]) => findings.slice(0, 40).map(({ path, name, around }) => `${path}: ${name} in "${around.replace(/\s+/g, " ")}"`);

test("no name or address taken over from the original, in the pages or in the registry, outside names/allowed.json", () => {
  const { findings, unused } = scan(site(dist));
  expect(list(findings)).toEqual([]);
  expect(unused.map(({ in: place, what }) => `${what} is in no file of ${place}`)).toEqual([]);
});

const planted: [what: string, path: string, text: string, name: string][] = [
  ["a person in a page", "/view/vega/sidebar-07/index.html", "<span>shadcn</span><span>m@example.com</span>", "shadcn"],
  ["a name over two lines", "/docs/components/item/index.html", "<p>Evil\n  Rabbit</p>", "Evil Rabbit"],
  ["a name in an attribute", "/docs/components/avatar/index.html", '<img src="/a.svg" alt="@maxleiter">', "maxleiter"],
  ["a name written with entities", "/index.html", "<p>Max&#x20;Leiter</p>", "Max Leiter"],
  ["a picture from elsewhere", "/docs/components/avatar/index.html", '<img src="https://github.com/evilrabbit.png">', "github.com/evilrabbit.png"],
  ["a host without a scheme", "/preview/item-example/index.html", '<img src="//avatar.vercel.sh/File">', "avatar.vercel.sh/File"],
  ["a person in the registry", "/r/styles/nova/sidebar-07.json", '{ "content": "name: \\"shadcn\\"" }', "shadcn"],
  ["a host in the registry", "/r/styles/nova/login-02.json", '{ "content": "src=\\"https://images.unsplash.com/photo-1\\"" }', "images.unsplash.com/photo-1"],
  ["a mail address", "/preview/input-example/index.html", '<input value="m@shadcn.com">', "shadcn"],
  ["a file name", "/avatars/shadcn.svg", "<svg/>", "shadcn"],
];

for (const [what, path, text, name] of planted)
  test(`the check sees ${what}`, () => {
    expect(scan([{ path, text }]).findings.map((finding) => finding.name.replace(/\s+/g, " "))).toContain(name);
  });
