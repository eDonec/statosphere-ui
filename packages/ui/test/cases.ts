import { readdirSync, writeFileSync } from "node:fs";

const folder = `${import.meta.dirname}/site/src/cases`;
const names = readdirSync(folder)
  .filter((file) => file.endsWith(".tsx"))
  .map((file) => file.slice(0, -4))
  .sort();

writeFileSync(
  `${folder}/index.ts`,
  `${names.map((name, index) => `import * as c${index} from "./${name}";`).join("\n")}

export const cases = { ${names.map((name, index) => `"${name}": c${index}`).join(", ")} } as unknown as Record<string, Record<string, () => JSX.Element>>;
`,
);
