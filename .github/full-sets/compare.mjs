import { readdirSync, readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

const plain = (html) => html.replace(/-[A-Z0-9]{8}\.(js|css)/g, ".$1").replace(/'sha256-[\w+/=]+'/g, "'sha256'");
const bareOf = (text) => text.replace(/(data-[a-z]~?=)[a-z]{4,12}(\d*\])/g, "$1ID$2").replace(/(data-[a-z]-)[a-z]{4,12}(?=")/g, "$1ID").replace(/(?<=(?:^|[;}\s])(?:import|export))\{[^{}]*\}(?=from|;|$)/g, (list) => `{${list.slice(1, -1).split(",").map((one) => one.split(" as ")[0].replace(/^[\w$]{1,2}$/, "_"))}}`).length;
const page = (root, file) => {
  const html = readFileSync(`${root}/${file}`, "utf8");
  const seen = new Set();
  let [js, gz, bare] = [0, 0, 0];
  const add = (name) => {
    if (seen.has(name)) return;
    seen.add(name);
    let text;
    try {
      text = readFileSync(`${root}/_stato/${name}`, "utf8");
    } catch {
      return;
    }
    js += text.length;
    bare += bareOf(text);
    gz += gzipSync(text).length;
    for (const [, next] of text.matchAll(/["'](?:\.\/|\/_stato\/)([\w$.-]+\.js)["']/g)) add(next);
  };
  for (const [, name] of html.matchAll(/_stato\/([\w$.-]+\.js)/g)) add(name);
  return { html, js, gz, bare };
};

const shown = (html) => {
  for (let before = ""; before !== html; ) {
    before = html;
    html = html.replace(/<template\b(?:(?!<template\b)[\s\S])*?<\/template>/g, "");
  }
  return html.replace(/<link rel="modulepreload"[^>]*>|<script type="module">[\s\S]*?<\/script>/g, "").replace(/<span(?: data-r="[^"]*")?>([^<]*)<\/span>/g, "$1").replace(/ data-(?:[a-z]|[por]-[\w-]+)="[^"]*"/g, "");
};

const around = (a, b) => {
  let at = 0;
  while (a[at] === b[at]) at++;
  const from = Math.max(0, at - 120);
  return `at ${at}\n  first  ${a.slice(from, at + 160)}\n  second ${b.slice(from, at + 160)}`;
};

// Every page of two builds: the HTML without hashes, and the script it loads, with what that imports.
export function comparePages(first, second, { ignoreProps = false } = {}) {
  const list = (root) => readdirSync(root, { recursive: true }).filter((file) => file.endsWith(".html")).sort();
  const [a, b] = [list(first), list(second)];
  const text = (html) => plain(ignoreProps ? html.replace(/ data-p="[^"]*"/g, "") : html);
  const found = { pages: a.length, same: 0, missing: a.filter((file) => !b.includes(file)), added: b.filter((file) => !a.includes(file)), html: [], larger: [], renamed: [], gained: [], smaller: [], sameSize: [], bytes: [0, 0] };
  for (const file of a) {
    if (!b.includes(file)) continue;
    const [x, y] = [page(first, file), page(second, file)];
    found.bytes[0] += x.gz;
    found.bytes[1] += y.gz;
    const [one, two] = [text(x.html), text(y.html)];
    if (one !== two) found.html.push({ id: file, visible: shown(one) !== shown(two), what: around(one, two) });
    if (x.html === y.html || (one === two && x.js === y.js && x.gz === y.gz)) {
      if (x.js === y.js && x.gz === y.gz) found.same++;
      continue;
    }
    const sizes = { id: file, js: y.js - x.js, gz: y.gz - x.gz };
    if (x.js === 0 && y.js > 0) found.gained.push(sizes);
    if (sizes.gz > 0 && y.bare <= x.bare) found.renamed.push(sizes);
    else if (sizes.gz > 0) found.larger.push(sizes);
    else if (sizes.gz < 0) found.smaller.push(sizes);
    else if (one === two) found.sameSize.push(sizes);
  }
  return found;
}
