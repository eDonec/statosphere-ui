import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { addsSyntaxErrors, countSyntaxErrors } from "../../src/codemod/parse.ts"
import type { Config } from "../../src/get-config.ts"
import { registryItemTailwindSchema } from "../../src/schema/schema.ts"
import { describe, expect, test } from "vitest"

import {
  transformTailwindConfig,
  type UpdaterTailwindConfig,
} from "../../src/updaters/update-tailwind-config.ts"


const CORPUS_DIR = path.resolve(
  __dirname,
  "../../test/fixtures/tailwind-config-corpus"
)

const FIXTURES = readdirSync(CORPUS_DIR)
  .filter((file) => /\.[cm]?[jt]s$/.test(file))
  .sort()
  .map((file) => ({
    name: file,
    raw: readFileSync(path.join(CORPUS_DIR, file), "utf8"),
  }))

function configFor(fixtureName: string) {
  return {
    resolvedPaths: {
      tailwindConfig: `tailwind.config${path.extname(fixtureName)}`,
    },
  } as Config
}

function readValue(name: string) {
  return registryItemTailwindSchema.parse({
    config: JSON.parse(
      readFileSync(path.join(CORPUS_DIR, "values", `${name}.json`), "utf8")
    ),
  }).config!
}

const VALUE_SETS = {
  index: readValue("index"),
  accordion: readValue("accordion"),
  sidebar: readValue("sidebar"),
  "init-slate": readValue("init-slate"),
  "init-neutral": readValue("init-neutral"),
  typography: {
    plugins: ['require("@tailwindcss/typography")'],
  },
  "font-family": {
    theme: {
      extend: {
        fontFamily: {
          sans: ["var(--font-sans)", "ui-sans-serif", "system-ui"],
          heading: ["var(--font-heading)"],
        },
      },
    },
  },
  "caret-blink": {
    theme: {
      extend: {
        keyframes: {
          "caret-blink": {
            "0%,70%,100%": { opacity: "1" },
            "20%,50%": { opacity: "0" },
          },
        },
        animation: {
          "caret-blink": "caret-blink 1.25s ease-out infinite",
        },
      },
    },
  },
  container: {
    theme: {
      container: {
        center: true,
        padding: "2rem",
        screens: {
          "2xl": "1400px",
        },
      },
    },
  },
} satisfies Record<string, UpdaterTailwindConfig>

type ValueSetName = keyof typeof VALUE_SETS

const CORPUS_SETS: ValueSetName[] = ["index", "accordion", "sidebar"]

const SET_FIXTURES: [ValueSetName, string[]][] = [
  [
    "init-slate",
    [
      "create-next-app--15.ts",
      "shadcn--next.js",
      "starter--t3-app.ts",
    ],
  ],
  [
    "init-neutral",
    [
      "broken--commented-out-plugins.ts",
      "broken--theme-member-access.js",
      "create-next-app--13.ts",
      "create-next-app--14.ts",
      "create-next-app--15-empty.ts",
      "create-next-app--15-js.mjs",
      "plugins--missing.js",
      "shadcn--next.js",
      "shadcn--monorepo-ui.ts",
      "starter--astro.mjs",
      "starter--laravel-breeze.js",
      "starter--vite.js",
      "text--crlf.ts",
    ],
  ],
  [
    "typography",
    [
      "broken--plugins-line-comment.js",
      "create-next-app--15.ts",
      "plugins--multiline.js",
      "plugins--multiline-no-trailing-comma.js",
      "plugins--single-quotes.js",
      "plugins--with-options.js",
      "repo--root.cjs",
      "shadcn--monorepo-ui.ts",
      "shadcn--next.js",
      "starter--laravel-breeze.js",
      "text--crlf-plugins.js",
    ],
  ],
  [
    "font-family",
    [
      "create-next-app--15.ts",
      "starter--laravel-breeze.js",
      "starter--t3-app.ts",
      "theme--spreads.mjs",
    ],
  ],
  [
    "caret-blink",
    [
      "create-next-app--15.ts",
      "repo--root.cjs",
      "starter--vite.js",
      "theme--computed-keys.js",
    ],
  ],
  [
    "container",
    [
      "create-next-app--15.ts",
      "shadcn--next-app-tailwind-v3.ts",
      "theme--literals.js",
    ],
  ],
]

const CHAINS: [ValueSetName, ValueSetName][] = [
  ["init-neutral", "accordion"],
  ["init-neutral", "sidebar"],
  ["init-slate", "init-slate"],
  ["accordion", "sidebar"],
  ["accordion", "accordion"],
  ["index", "index"],
]

const CHAIN_FIXTURES = [
  "create-next-app--14.ts",
  "create-next-app--15-js.mjs",
  "plugins--missing.js",
  "shadcn--next.js",
  "starter--astro.mjs",
  "starter--laravel-breeze.js",
  "starter--t3-app.ts",
  "text--crlf.ts",
  "theme--root-spread-comments.js",
  "theme--spreads.mjs",
]

function lineDiff(before: string, after: string) {
  if (before === after) {
    return "(unchanged)"
  }

  const a = before.split("\n")
  const b = after.split("\n")
  const lcs = Array.from(
    { length: a.length + 1 },
    () => new Uint32Array(b.length + 1)
  )
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      lcs[i][j] =
        a[i] === b[j]
          ? lcs[i + 1][j + 1] + 1
          : Math.max(lcs[i + 1][j], lcs[i][j + 1])
    }
  }

  const out: string[] = []
  let i = 0
  let j = 0
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      i++
      j++
      continue
    }

    const start = [i + 1, j + 1]
    const removed: string[] = []
    const added: string[] = []
    while (
      (i < a.length || j < b.length) &&
      !(i < a.length && j < b.length && a[i] === b[j])
    ) {
      if (j < b.length && (i === a.length || lcs[i][j + 1] >= lcs[i + 1][j])) {
        added.push(b[j++])
      } else {
        removed.push(a[i++])
      }
    }
    out.push(
      `@@ -${start[0]} +${start[1]} @@`,
      ...removed.map((line) => `- ${line}`),
      ...added.map((line) => `+ ${line}`)
    )
  }

  return out.join("\n")
}

function showCarriageReturns(text: string) {
  return text.replace(/\r/g, "␍")
}

function syntaxErrors(code: string) {
  const count = countSyntaxErrors(code)
  return count === Infinity ? "unparsable" : String(count)
}

async function transform(input: string, setName: ValueSetName, name: string) {
  return transformTailwindConfig(
    input,
    structuredClone(VALUE_SETS[setName]),
    configFor(name)
  )
}

async function edit(input: string, setName: ValueSetName, name: string) {
  let output: string
  try {
    output = await transform(input, setName, name)
  } catch (error) {
    return `throws: ${String(error).split("\n")[0]}`
  }

  const diff = lineDiff(showCarriageReturns(input), showCarriageReturns(output))
  if (addsSyntaxErrors(input, output)) {
    return `adds syntax errors: ${syntaxErrors(input)} -> ${syntaxErrors(output)}\n${diff}`
  }
  return diff
}

function getFixture(name: string) {
  const fixture = FIXTURES.find((fixture) => fixture.name === name)
  if (!fixture) {
    throw new Error(`${name} is not in the corpus.`)
  }
  return fixture
}

for (const setName of CORPUS_SETS) {
  describe(setName, () => {
    for (const fixture of FIXTURES) {
      test(fixture.name, async () => {
        expect(await edit(fixture.raw, setName, fixture.name)).toMatchSnapshot()
      })
    }
  })
}

for (const [setName, names] of SET_FIXTURES) {
  describe(setName, () => {
    for (const name of names) {
      test(name, async () => {
        const fixture = getFixture(name)
        expect(await edit(fixture.raw, setName, name)).toMatchSnapshot()
      })
    }
  })
}

for (const [first, second] of CHAINS) {
  describe(`${first}, then ${second}`, () => {
    for (const name of CHAIN_FIXTURES) {
      test(name, async () => {
        const edited = await transform(getFixture(name).raw, first, name)
        expect(await edit(edited, second, name)).toMatchSnapshot()
      })
    }
  })
}
