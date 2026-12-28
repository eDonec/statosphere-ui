import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import type { Config } from "../../src/get-config.ts"
import { beforeEach, describe, expect, test } from "vitest"

import { transform, type Transformer, type TransformOpts } from "../../src/transformers/index.ts"
import stone from "../fixtures/colors/stone.json" with { type: "json" }
import { transformAsChild } from "../../src/transformers/transform-aschild.ts"
import { transformCleanup } from "../../src/transformers/transform-cleanup.ts"
import { transformCssVars } from "../../src/transformers/transform-css-vars.ts"
import { transformFont } from "../../src/transformers/transform-font.ts"
import { transformIcons } from "../../src/transformers/transform-icons.ts"
import { transformImport } from "../../src/transformers/transform-import.ts"
import { transformMenu } from "../../src/transformers/transform-menu.ts"
import { transformNext } from "../../src/transformers/transform-next.ts"
import { transformRsc } from "../../src/transformers/transform-rsc.ts"
import { transformRtl } from "../../src/transformers/transform-rtl.ts"
import { transformTwPrefixes } from "../../src/transformers/transform-tw-prefix.ts"


const CORPUS_DIR = path.resolve(
  __dirname,
  "../../test/fixtures/transform-corpus"
)
const TAILWIND_V4_PROJECT = path.resolve(
  __dirname,
  "../../test/fixtures/vite-with-tailwind"
)

const FIXTURES = readdirSync(CORPUS_DIR)
  .filter((file) => /\.tsx?$/.test(file))
  .sort()
  .map((file) => ({
    name: file,
    filename: file.split("--")[1],
    raw: readFileSync(path.join(CORPUS_DIR, file), "utf8"),
  }))

type Case = {
  config: Config
  options?: Pick<
    TransformOpts,
    "baseColor" | "isRemote" | "supportedFontMarkers"
  >
}

function createConfig(overrides: {
  style: string
  tsx?: boolean
  rsc?: boolean
  iconLibrary: string
  menuColor?: Config["menuColor"]
  rtl?: boolean
  tailwind?: Partial<Config["tailwind"]>
  aliases: Config["aliases"]
  cwd?: string
}) {
  return {
    $schema: "https://ui.statosphere.dev/schema.json",
    style: overrides.style,
    tsx: overrides.tsx ?? true,
    rsc: overrides.rsc ?? true,
    iconLibrary: overrides.iconLibrary,
    menuColor: overrides.menuColor,
    rtl: overrides.rtl ?? false,
    tailwind: {
      config: "",
      css: "app/globals.css",
      baseColor: "neutral",
      cssVariables: true,
      prefix: "",
      ...overrides.tailwind,
    },
    aliases: overrides.aliases,
    resolvedPaths: {
      cwd: overrides.cwd ?? "",
      tailwindConfig: "",
      tailwindCss: "",
      utils: "",
      components: "",
      lib: "",
      hooks: "",
      ui: "",
    },
  } as Config
}

const CASES = {
  radix: {
    config: createConfig({
      style: "radix-nova",
      iconLibrary: "lucide",
      menuColor: "default",
      aliases: {
        components: "@/components",
        utils: "@/lib/utils",
        ui: "@/components/ui",
        lib: "@/lib",
        hooks: "@/hooks",
      },
    }),
  },
  base: {
    config: createConfig({
      style: "base-nova",
      rsc: false,
      iconLibrary: "tabler",
      menuColor: "inverted",
      rtl: true,
      aliases: {
        components: "~/components",
        utils: "~/lib/utils",
        ui: "~/components/ui",
        lib: "~/lib",
        hooks: "~/hooks",
      },
    }),
    options: { supportedFontMarkers: ["cn-font-heading"] },
  },
  "prefix-v4": {
    config: createConfig({
      style: "base-nova",
      iconLibrary: "hugeicons",
      menuColor: "default-translucent",
      tailwind: { prefix: "tw" },
      cwd: TAILWIND_V4_PROJECT,
      aliases: {
        components: "@/components",
        utils: "@/lib/utils",
        ui: "@/components/ui",
        lib: "@/lib",
        hooks: "@/hooks",
      },
    }),
  },
  "prefix-v3": {
    config: createConfig({
      style: "radix-nova",
      rsc: false,
      iconLibrary: "phosphor",
      menuColor: "inverted-translucent",
      rtl: true,
      tailwind: {
        config: "tailwind.config.js",
        prefix: "tw-",
        cssVariables: false,
        baseColor: "stone",
      },
      aliases: {
        components: "@/components",
        utils: "@/lib/utils",
        ui: "@/components/ui",
        lib: "@/lib",
        hooks: "@/hooks",
      },
    }),
    options: { baseColor: stone },
  },
  jsx: {
    config: createConfig({
      style: "base-lyra",
      tsx: false,
      rsc: false,
      iconLibrary: "remixicon",
      aliases: {
        components: "@workspace/ui/components",
        utils: "@workspace/ui/lib/utils",
        ui: "@workspace/ui/components",
        lib: "@workspace/ui/lib",
        hooks: "@workspace/ui/hooks",
      },
    }),
    options: { isRemote: true },
  },
  imports: {
    config: createConfig({
      style: "radix-nova",
      iconLibrary: "lucide",
      rtl: true,
      aliases: {
        components: "#components",
        utils: "#lib/utils",
        ui: "#components/ui",
        lib: "#lib",
        hooks: "#hooks",
      },
    }),
  },
} satisfies Record<string, Case>

type CaseName = keyof typeof CASES

function installChain(fixture: string): Transformer[] {
  return [
    transformImport,
    transformRsc,
    transformCssVars,
    transformTwPrefixes,
    transformIcons,
    transformMenu,
    transformAsChild,
    transformRtl,
    ...(fixture.endsWith("middleware.ts") ? [transformNext] : []),
    transformFont,
    transformCleanup,
  ]
}

const SINGLE: [string, Transformer, CaseName[]][] = [
  ["transformImport", transformImport, ["radix", "jsx", "imports"]],
  ["transformRsc", transformRsc, ["base"]],
  ["transformCssVars", transformCssVars, ["prefix-v3"]],
  ["transformTwPrefixes", transformTwPrefixes, ["prefix-v4", "prefix-v3"]],
  [
    "transformIcons",
    transformIcons,
    ["radix", "base", "prefix-v4", "prefix-v3", "jsx"],
  ],
  ["transformMenu", transformMenu, ["radix", "base", "prefix-v4", "prefix-v3"]],
  ["transformAsChild", transformAsChild, ["base"]],
  ["transformRtl", transformRtl, ["base"]],
  ["transformNext", transformNext, ["radix"]],
  ["transformFont", transformFont, ["radix", "base"]],
  ["transformCleanup", transformCleanup, ["radix"]],
]

async function run(
  fixture: (typeof FIXTURES)[number],
  caseName: CaseName,
  transformers?: Transformer[],
  transformJsx?: boolean
) {
  const { config, options } = CASES[caseName] as Case
  return transform(
    {
      filename: fixture.filename,
      raw: fixture.raw,
      config,
      transformJsx,
      ...options,
    },
    transformers
  )
}

async function resetRscDirectiveState() {
  await transform(
    { filename: "reset.tsx", raw: `"use foo"\n`, config: {} as Config },
    [transformRsc]
  )
}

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

beforeEach(async () => {
  await resetRscDirectiveState()
})

describe("no transformers", () => {
  for (const fixture of FIXTURES) {
    test(fixture.name, async () => {
      expect(
        lineDiff(fixture.raw, await run(fixture, "radix", []))
      ).toMatchSnapshot()
    })
  }
})

for (const [name, transformer, caseNames] of SINGLE) {
  for (const caseName of caseNames) {
    describe(`${name} (${caseName})`, () => {
      for (const fixture of FIXTURES) {
        test(fixture.name, async () => {
          expect(
            lineDiff(fixture.raw, await run(fixture, caseName, [transformer]))
          ).toMatchSnapshot()
        })
      }
    })
  }
}

describe("transformJsx (jsx)", () => {
  for (const fixture of FIXTURES) {
    test(fixture.name, async () => {
      expect(
        lineDiff(fixture.raw, await run(fixture, "jsx", [], true))
      ).toMatchSnapshot()
    })
  }
})

for (const caseName of Object.keys(CASES) as CaseName[]) {
  describe(`install chain (${caseName})`, () => {
    for (const fixture of FIXTURES) {
      test(fixture.name, async () => {
        const { config } = CASES[caseName] as Case
        expect(
          lineDiff(
            fixture.raw,
            await run(
              fixture,
              caseName,
              installChain(fixture.name),
              !config.tsx
            )
          )
        ).toMatchSnapshot()
      })
    }
  })
}

for (const caseName of ["radix", "base"] as CaseName[]) {
  describe(`default chain (${caseName})`, () => {
    for (const fixture of FIXTURES) {
      test(fixture.name, async () => {
        expect(
          lineDiff(fixture.raw, await run(fixture, caseName))
        ).toMatchSnapshot()
      })
    }
  })
}
