import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { pages } from "docs:content";
import { list } from "./changelog";
import { picture } from "../src/shell/picture";

const cache = "node_modules/.cache/docs-engine/pictures";

export async function pictureOf(slug: string): Promise<Uint8Array> {
  const page = [...pages, list].find((page) => page.slug === slug);
  if (!page) throw new Error(`There is no page ${slug}`);
  const { title, description } = page.meta;
  const key = createHash("sha256")
    .update(await readFile("src/shell/picture.ts"))
    .update(JSON.stringify([title, description]))
    .digest("hex");
  const file = `${cache}/${key}.png`;
  try {
    return await readFile(file);
  } catch {
    const bytes = await picture({ title, description });
    await mkdir(cache, { recursive: true });
    await writeFile(file, bytes);
    return bytes;
  }
}
