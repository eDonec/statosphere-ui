import * as sync from "node:fs";
import * as promises from "node:fs/promises";
import path from "node:path";

const parse = (text: string) => JSON.parse(text.replace(/^\uFEFF/, ""));

const readJson = async (file: string) => parse(await promises.readFile(file, "utf8"));

function readJsonSync(file: string, options: { throws?: boolean } = {}) {
  try {
    return parse(sync.readFileSync(file, "utf8"));
  } catch (error) {
    if (options.throws !== false) {
      throw error;
    }
    return null;
  }
}

const writeJson = (file: string, value: unknown, options: { spaces?: number } = {}) =>
  promises.writeFile(file, `${JSON.stringify(value, null, options.spaces)}\n`, "utf8");

const ensureDir = (folder: string) => promises.mkdir(folder, { recursive: true });

const extras = {
  ensureDir,
  readJson,
  readJSON: readJson,
  readJsonSync,
  readJSONSync: readJsonSync,
  writeJson,
  writeJSON: writeJson,
  pathExists: async (file: string) => sync.existsSync(file),
  remove: (file: string) => promises.rm(file, { recursive: true, force: true, maxRetries: 3 }),
  copy: (from: string, to: string, options: { filter?: (source: string) => boolean } = {}) =>
    promises.cp(from, to, { recursive: true, ...options }),
  move: async (from: string, to: string) => {
    await ensureDir(path.dirname(to));
    await promises.rename(from, to);
  },
  outputFile: async (file: string, content: string) => {
    await ensureDir(path.dirname(file));
    await promises.writeFile(file, content);
  },
};

type Files = Omit<typeof sync, keyof typeof promises | keyof typeof extras> &
  Omit<typeof promises, keyof typeof extras> &
  typeof extras;

const files: Files = { ...sync, ...promises, ...extras };

export default files;
