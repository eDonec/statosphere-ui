import { execFileSync } from "node:child_process";
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { build, type Metafile } from "esbuild";

const root = fileURLToPath(new URL("../", import.meta.url));
const dist = join(root, "dist");
const styles = join(root, "../ui/src/styles");
const BROWSER_ENTRIES = ["preset", "schema"];
const entries = ["index", "icons", "mcp", "preset", "registry", "schema", "utils"];

rmSync(dist, { recursive: true, force: true });

const { metafile } = await build({
  absWorkingDir: root,
  entryPoints: [
    { in: "src/cli.ts", out: "cli" },
    ...entries.map((name) => ({ in: `src/entries/${name}.ts`, out: name })),
  ],
  outdir: "dist",
  chunkNames: "chunks/[name]-[hash]",
  bundle: true,
  splitting: true,
  minify: true,
  format: "esm",
  platform: "node",
  target: "node22.18",
  mainFields: ["module", "main"],
  legalComments: "none",
  metafile: true,
  banner: {
    js: 'import{createRequire as __createRequire}from"node:module";const require=__createRequire(import.meta.url);',
  },
});

for (const name of BROWSER_ENTRIES) {
  const file = join(dist, `${name}.js`);
  await build({
    absWorkingDir: root,
    entryPoints: [`src/entries/${name}.ts`],
    outfile: file,
    bundle: true,
    minify: true,
    format: "esm",
    platform: "neutral",
    target: "es2024",
    legalComments: "none",
    allowOverwrite: true,
  });
}

writeFileSync(
  join(dist, "tailwind.css"),
  `${["tailwind.css", "checks.css"].map((file) => readFileSync(join(styles, file), "utf8").trim()).join("\n\n")}\n`,
);
cpSync(join(root, "schema"), join(dist, "schema"), { recursive: true });
writeFileSync(
  join(dist, "THIRD-PARTY-LICENSES.txt"),
  [collectLicenses(metafile), readFileSync(join(root, "../ui/THIRD-PARTY-LICENSES.txt"), "utf8")].join(
    `\n${"-".repeat(72)}\n\n`,
  ),
);

const types = join(dist, "types");
execFileSync(process.execPath, [findBinary("typescript", "tsc"), "-p", "tsconfig.build.json"], {
  cwd: root,
  stdio: "inherit",
});
const reached = new Set<string>();
for (const name of entries) {
  reachTypes(join(types, "entries", `${name}.d.ts`));
}
for (const file of readdirSync(types, { recursive: true, encoding: "utf8" })) {
  const path = join(types, file);
  if (file.endsWith(".d.ts") && !reached.has(path)) {
    rmSync(path);
  }
}

const size = Object.values(metafile.outputs).reduce((total, { bytes }) => total + bytes, 0);
console.log(`dist: ${Object.keys(metafile.outputs).length} modules, ${Math.round(size / 1024)} KB`);

function findBinary(name: string, binary: string) {
  const manifest = createRequire(import.meta.url).resolve(`${name}/package.json`);
  const { bin } = JSON.parse(readFileSync(manifest, "utf8")) as { bin: Record<string, string> };
  return join(dirname(manifest), bin[binary]);
}

function collectLicenses({ outputs }: Metafile) {
  const packages = new Map<string, string>();
  for (const input of Object.values(outputs).flatMap(({ inputs }) => Object.keys(inputs))) {
    const match = /^(.*node_modules\/((?:@[^/]+\/)?[^/]+))\//.exec(input.replaceAll("\\", "/"));
    if (match && !packages.has(match[2])) {
      packages.set(match[2], join(root, match[1]));
    }
  }
  return [...packages]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, folder]) => {
      const { version, license } = JSON.parse(readFileSync(join(folder, "package.json"), "utf8")) as {
        version: string;
        license?: string;
      };
      const file = readdirSync(folder).find((entry) => /^licen[cs]e(?:$|[.-])/i.test(entry));
      if (!file && !license) {
        throw new Error(`${relative(root, folder)} has no license.`);
      }
      const text =
        file && existsSync(join(folder, file))
          ? readFileSync(join(folder, file), "utf8").trim()
          : `License: ${license}`;
      return `${name} ${version}\n\n${text}\n`;
    })
    .join(`\n${"-".repeat(72)}\n\n`);
}

function reachTypes(file: string) {
  if (reached.has(file)) {
    return;
  }
  reached.add(file);
  const text = readFileSync(file, "utf8");
  for (const [, specifier] of text.matchAll(/(?:from |import\()"([^"]+)"/g)) {
    if (specifier.startsWith(".")) {
      reachTypes(join(dirname(file), specifier.replace(/\.ts$/, ".d.ts")));
    } else if (!specifier.startsWith("node:")) {
      throw new Error(`The types of ${relative(types, file)} need ${specifier}, which a user does not have.`);
    }
  }
  writeFileSync(file, text.replace(/(from |import\()"(\.[^"]+)\.ts"/g, '$1"$2.js"'));
}
