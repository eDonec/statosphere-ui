import { dirname } from "node:path";
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { example, bench } from "../examples.ts";
import { buildSite, dist } from "../site.ts";
import { clear, shell, theirs, theirStyle } from "../theirs.ts";

export const made = `${bench}/.site-speed`;

export async function buildPages(names: readonly string[]): Promise<void> {
  const list = names.map(example);
  rmSync(made, { recursive: true, force: true });
  await buildSite(list);
  cpSync(dist, `${made}/ours`, { recursive: true });
  clear();
  mkdirSync(`${made}/theirs/built`, { recursive: true });
  for (const one of list) {
    const built = await theirs(one, true);
    const folder = `/built/${one.name}`;
    mkdirSync(`${made}/theirs/filled/${one.name}`, { recursive: true });
    for (const [file, text] of built.files) {
      mkdirSync(dirname(`${made}/theirs${folder}/${file}`), { recursive: true });
      writeFileSync(`${made}/theirs${folder}/${file}`, text);
    }
    writeFileSync(`${made}/theirs/filled/${one.name}/index.html`, shell(built, folder, "/built/styles.css"));
  }
  writeFileSync(`${made}/theirs/built/styles.css`, await theirStyle("all"));
}
