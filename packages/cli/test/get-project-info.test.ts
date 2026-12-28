import { promises as fs } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { FRAMEWORKS } from "../src/frameworks.ts"
import { getConfig, resolveConfigPaths } from "../src/get-config.ts"
import { getBuiltinRegistryIndex } from "../src/registry/api.ts"
import { getFixturesDir } from "./test-helpers/index.ts"
import fsExtra from "../src/fs.ts"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import {
  getFrameworkVersion,
  getProjectComponents,
  getProjectInfo,
  getTailwindCssFile,
  getTsConfigAliasPrefix,
  isTypeScriptProject,
} from "../src/get-project-info.ts"

vi.mock("../src/get-config.ts", () => ({
  getConfig: vi.fn(),
  resolveConfigPaths: vi.fn(),
}))

vi.mock("../src/registry/api.ts", () => ({
  getBuiltinRegistryIndex: vi.fn(),
}))

const PROJECTS = [
  {
    name: "next-app",
    type: {
      framework: FRAMEWORKS.manual,
      isSrcDir: false,
      isTsx: true,
      tailwindConfigFile: "tailwind.config.ts",
      tailwindCssFile: "app/globals.css",
      tailwindVersion: "v3",
      frameworkVersion: null,
      aliasPrefix: "@",
    },
  },
  {
    name: "next-app-src",
    type: {
      framework: FRAMEWORKS.manual,
      isSrcDir: true,
      isTsx: true,
      tailwindConfigFile: "tailwind.config.ts",
      tailwindCssFile: "src/app/styles.css",
      tailwindVersion: "v3",
      frameworkVersion: null,
      aliasPrefix: "#",
    },
  },
  {
    name: "next-app-imports",
    type: {
      framework: FRAMEWORKS.manual,
      isSrcDir: true,
      isTsx: true,
      tailwindConfigFile: "tailwind.config.ts",
      tailwindCssFile: "src/app/styles.css",
      tailwindVersion: "v3",
      frameworkVersion: null,
      aliasPrefix: "#",
    },
  },
  {
    name: "vite-app-imports",
    type: {
      framework: FRAMEWORKS.manual,
      isSrcDir: true,
      isTsx: true,
      tailwindConfigFile: null,
      tailwindCssFile: "src/index.css",
      tailwindVersion: "v4",
      frameworkVersion: null,
      aliasPrefix: "#custom",
    },
  },
  {
    name: "vite-root-imports",
    type: {
      framework: FRAMEWORKS.manual,
      isSrcDir: true,
      isTsx: true,
      tailwindConfigFile: null,
      tailwindCssFile: "src/index.css",
      tailwindVersion: "v4",
      frameworkVersion: null,
      aliasPrefix: "#",
    },
  },
  {
    name: "vite-partial-imports",
    type: {
      framework: FRAMEWORKS.manual,
      isSrcDir: true,
      isTsx: true,
      tailwindConfigFile: null,
      tailwindCssFile: "src/index.css",
      tailwindVersion: "v4",
      frameworkVersion: null,
      aliasPrefix: "#",
    },
  },
  {
    name: "next-pages",
    type: {
      framework: FRAMEWORKS.manual,
      isSrcDir: false,
      isTsx: true,
      tailwindConfigFile: "tailwind.config.ts",
      tailwindCssFile: "styles/globals.css",
      tailwindVersion: "v4",
      frameworkVersion: null,
      aliasPrefix: "~",
    },
  },
  {
    name: "next-pages-src",
    type: {
      framework: FRAMEWORKS.manual,
      isSrcDir: true,
      isTsx: true,
      tailwindConfigFile: "tailwind.config.ts",
      tailwindCssFile: "src/styles/globals.css",
      tailwindVersion: "v4",
      frameworkVersion: null,
      aliasPrefix: "@",
    },
  },
  {
    name: "t3-app",
    type: {
      framework: FRAMEWORKS.manual,
      isSrcDir: true,
      isTsx: true,
      tailwindConfigFile: "tailwind.config.ts",
      tailwindCssFile: "src/styles/globals.css",
      tailwindVersion: "v3",
      frameworkVersion: null,
      aliasPrefix: "~",
    },
  },
  {
    name: "t3-pages",
    type: {
      framework: FRAMEWORKS.manual,
      isSrcDir: true,
      isTsx: true,
      tailwindConfigFile: "tailwind.config.ts",
      tailwindCssFile: "src/styles/globals.css",
      tailwindVersion: "v3",
      frameworkVersion: null,
      aliasPrefix: "~",
    },
  },
  {
    name: "remix",
    type: {
      framework: FRAMEWORKS.manual,
      isSrcDir: false,
      isTsx: true,
      tailwindConfigFile: "tailwind.config.ts",
      tailwindCssFile: "app/tailwind.css",
      tailwindVersion: "v3",
      frameworkVersion: null,
      aliasPrefix: "~",
    },
  },
  {
    name: "remix-indie-stack",
    type: {
      framework: FRAMEWORKS.manual,
      isSrcDir: false,
      isTsx: true,
      tailwindConfigFile: "tailwind.config.ts",
      tailwindCssFile: "app/tailwind.css",
      tailwindVersion: "v3",
      frameworkVersion: null,
      aliasPrefix: "~",
    },
  },
  {
    name: "vite",
    type: {
      framework: FRAMEWORKS.manual,
      isSrcDir: true,
      isTsx: true,
      tailwindConfigFile: "tailwind.config.js",
      tailwindCssFile: "src/index.css",
      tailwindVersion: "v3",
      frameworkVersion: null,
      aliasPrefix: null,
    },
  },
]

describe("get project info", async () => {
  it.each(PROJECTS)(`getProjectType($name) -> $type`, async ({ name, type }) => {
    expect(
      await getProjectInfo(getFixturesDir("frameworks", name))
    ).toStrictEqual(type)
  })

  it.each(PROJECTS)(
    "getProjectType($name) with a stato.config.ts",
    async ({ name, type }) => {
      const cwd = await fsExtra.mkdtemp(path.join(tmpdir(), "stato-ui-info-"))

      try {
        await fsExtra.copy(getFixturesDir("frameworks", name), cwd)
        await fsExtra.writeFile(path.join(cwd, "stato.config.ts"), "export default {}\n")

        expect(await getProjectInfo(cwd)).toStrictEqual({
          ...type,
          framework: FRAMEWORKS.statosphere,
        })
      } finally {
        await fsExtra.remove(cwd)
      }
    }
  )

  it("reads StatoSphere and its version from package.json", async () => {
    const cwd = await fsExtra.mkdtemp(path.join(tmpdir(), "stato-ui-info-"))

    try {
      await fsExtra.copy(getFixturesDir("frameworks", "vite"), cwd)
      const file = path.join(cwd, "package.json")
      const { dependencies, ...packageJson } = await fsExtra.readJson(file)
      await fsExtra.writeJson(file, {
        ...packageJson,
        dependencies: { ...dependencies, statosphere: "^0.4.0" },
      })

      expect(await getProjectInfo(cwd)).toMatchObject({
        framework: FRAMEWORKS.statosphere,
        frameworkVersion: "0.4.0",
      })
    } finally {
      await fsExtra.remove(cwd)
    }
  })
})

describe("getFrameworkVersion", () => {
  describe("StatoSphere version detection", () => {
    it.each([
      {
        name: "exact semver",
        input: "16.0.0",
        framework: "statosphere",
        expected: "16.0.0",
      },
      {
        name: "caret prefix",
        input: "^16.1.2",
        framework: "statosphere",
        expected: "16.1.2",
      },
      {
        name: "tilde prefix",
        input: "~15.0.3",
        framework: "statosphere",
        expected: "15.0.3",
      },
      {
        name: "version range",
        input: ">=15.0.0 <16.0.0",
        framework: "statosphere",
        expected: "15.0.0",
      },
      {
        name: "latest tag",
        input: "latest",
        framework: "statosphere",
        expected: "latest",
      },
      {
        name: "canary tag",
        input: "canary",
        framework: "statosphere",
        expected: "canary",
      },
      {
        name: "rc tag",
        input: "rc",
        framework: "statosphere",
        expected: "rc",
      },
    ])(
      `should extract $name ($input) -> $expected`,
      async ({ input, framework, expected }) => {
        const packageJson = {
          dependencies: {
            statosphere: input,
          },
        }
        const version = await getFrameworkVersion(
          FRAMEWORKS[framework as keyof typeof FRAMEWORKS],
          packageJson
        )
        expect(version).toBe(expected)
      }
    )

    it("should handle version in devDependencies", async () => {
      const packageJson = {
        devDependencies: {
          statosphere: "16.0.0",
        },
      }
      const version = await getFrameworkVersion(
        FRAMEWORKS.statosphere,
        packageJson
      )
      expect(version).toBe("16.0.0")
    })

    it("should return null when statosphere is not in dependencies", async () => {
      const packageJson = {
        dependencies: {
          react: "^18.0.0",
        },
      }
      const version = await getFrameworkVersion(
        FRAMEWORKS.statosphere,
        packageJson
      )
      expect(version).toBe(null)
    })

    it("should return null when packageJson is null", async () => {
      const version = await getFrameworkVersion(FRAMEWORKS.statosphere, null)
      expect(version).toBe(null)
    })
  })

  describe("Other frameworks", () => {
    it.each([
      {
        name: "Vite",
        framework: "manual",
        package: "vite",
        version: "^5.0.0",
      },
      {
        name: "Remix",
        framework: "manual",
        package: "@remix-run/react",
        version: "^2.0.0",
      },
      {
        name: "Astro",
        framework: "manual",
        package: "astro",
        version: "^4.0.0",
      },
    ])(
      `should return null for $name`,
      async ({ framework, package: pkg, version: ver }) => {
        const packageJson = {
          dependencies: {
            [pkg]: ver,
          },
        }
        const version = await getFrameworkVersion(
          FRAMEWORKS[framework as keyof typeof FRAMEWORKS],
          packageJson
        )
        expect(version).toBe(null)
      }
    )
  })
})

describe("getProjectComponents", () => {
  let tmpDir: string

  beforeEach(async () => {
    tmpDir = await fs.mkdtemp(path.join(tmpdir(), "test-"))
  })

  afterEach(async () => {
    vi.resetAllMocks()
    await fs.rm(tmpDir, { recursive: true, force: true })
  })

  it("should return empty array when no config exists", async () => {
    vi.mocked(getConfig).mockResolvedValue(null)

    const result = await getProjectComponents(tmpDir)

    expect(result).toEqual([])
  })

  it("should return empty array when ui directory does not exist", async () => {
    vi.mocked(getConfig).mockResolvedValue({} as any)
    vi.mocked(resolveConfigPaths).mockResolvedValue({
      resolvedPaths: { ui: path.join(tmpDir, "ui") },
    } as any)

    const result = await getProjectComponents(tmpDir)

    expect(result).toEqual([])
  })

  it("should return only components that exist in the registry", async () => {
    const uiDir = path.join(tmpDir, "ui")
    await fs.mkdir(uiDir, { recursive: true })
    await fs.writeFile(path.join(uiDir, "button.tsx"), "")
    await fs.writeFile(path.join(uiDir, "card.tsx"), "")
    await fs.writeFile(path.join(uiDir, "my-custom-component.tsx"), "")

    vi.mocked(getConfig).mockResolvedValue({} as any)
    vi.mocked(resolveConfigPaths).mockResolvedValue({
      resolvedPaths: { ui: uiDir },
    } as any)
    vi.mocked(getBuiltinRegistryIndex).mockResolvedValue([
      { name: "button" },
      { name: "card" },
      { name: "dialog" },
    ] as any)

    const result = await getProjectComponents(tmpDir)

    expect(result).toEqual(["button", "card"])
  })

  it("should handle jsx files", async () => {
    const uiDir = path.join(tmpDir, "ui")
    await fs.mkdir(uiDir, { recursive: true })
    await fs.writeFile(path.join(uiDir, "button.jsx"), "")

    vi.mocked(getConfig).mockResolvedValue({} as any)
    vi.mocked(resolveConfigPaths).mockResolvedValue({
      resolvedPaths: { ui: uiDir },
    } as any)
    vi.mocked(getBuiltinRegistryIndex).mockResolvedValue([
      { name: "button" },
    ] as any)

    const result = await getProjectComponents(tmpDir)

    expect(result).toEqual(["button"])
  })

  it("should ignore non-tsx/jsx files", async () => {
    const uiDir = path.join(tmpDir, "ui")
    await fs.mkdir(uiDir, { recursive: true })
    await fs.writeFile(path.join(uiDir, "button.tsx"), "")
    await fs.writeFile(path.join(uiDir, "utils.ts"), "")
    await fs.writeFile(path.join(uiDir, "styles.css"), "")
    await fs.writeFile(path.join(uiDir, "README.md"), "")

    vi.mocked(getConfig).mockResolvedValue({} as any)
    vi.mocked(resolveConfigPaths).mockResolvedValue({
      resolvedPaths: { ui: uiDir },
    } as any)
    vi.mocked(getBuiltinRegistryIndex).mockResolvedValue([
      { name: "button" },
    ] as any)

    const result = await getProjectComponents(tmpDir)

    expect(result).toEqual(["button"])
  })

  it("should throw when the registry index cannot be loaded", async () => {
    const uiDir = path.join(tmpDir, "ui")
    await fs.mkdir(uiDir, { recursive: true })
    await fs.writeFile(path.join(uiDir, "button.tsx"), "")

    vi.mocked(getConfig).mockResolvedValue({} as any)
    vi.mocked(resolveConfigPaths).mockResolvedValue({
      resolvedPaths: { ui: uiDir },
    } as any)
    vi.mocked(getBuiltinRegistryIndex).mockRejectedValue(
      new Error("Failed to load registry index.")
    )

    await expect(getProjectComponents(tmpDir)).rejects.toThrow(
      "Failed to load registry index."
    )
  })

  it("should return empty array when ui directory is empty", async () => {
    const uiDir = path.join(tmpDir, "ui")
    await fs.mkdir(uiDir, { recursive: true })

    vi.mocked(getConfig).mockResolvedValue({} as any)
    vi.mocked(resolveConfigPaths).mockResolvedValue({
      resolvedPaths: { ui: uiDir },
    } as any)
    vi.mocked(getBuiltinRegistryIndex).mockResolvedValue([
      { name: "button" },
    ] as any)

    const result = await getProjectComponents(tmpDir)

    expect(result).toEqual([])
  })
})

describe("get tailwindcss file", async () => {
  it.each([
    {
      name: "next-app",
      file: "app/globals.css",
    },
    {
      name: "next-app-src",
      file: "src/app/styles.css",
    },
    {
      name: "next-pages",
      file: "styles/globals.css",
    },
    {
      name: "next-pages-src",
      file: "src/styles/globals.css",
    },
    {
      name: "t3-app",
      file: "src/styles/globals.css",
    },
    {
      name: "t3-pages",
      file: "src/styles/globals.css",
    },
    {
      name: "remix",
      file: "app/tailwind.css",
    },
    {
      name: "vite",
      file: "src/index.css",
    },
  ])(`getTailwindCssFile($name) -> $file`, async ({ name, file }) => {
    expect(await getTailwindCssFile(getFixturesDir("frameworks", name))).toBe(
      file
    )
  })

  it("should use configCssFile when provided and file exists", async () => {
    const cwd = getFixturesDir("frameworks", "next-monorepo")
    expect(await getTailwindCssFile(cwd, "packages/ui/src/globals.css")).toBe(
      "packages/ui/src/globals.css"
    )
  })

  it("should fall back to glob when configCssFile does not exist", async () => {
    const cwd = getFixturesDir("frameworks", "next-app")
    expect(await getTailwindCssFile(cwd, "nonexistent/styles.css")).toBe(
      "app/globals.css"
    )
  })

  it("should return null when no css file found and no configCssFile", async () => {
    const cwd = getFixturesDir("frameworks", "next-monorepo")
    expect(await getTailwindCssFile(cwd)).toBe("packages/ui/src/globals.css")
  })
})

describe("get ts config alias prefix", async () => {
  it.each([
    {
      name: "next-app",
      prefix: "@",
    },
    {
      name: "next-app-src",
      prefix: "#",
    },
    {
      name: "next-pages",
      prefix: "~",
    },
    {
      name: "next-pages-src",
      prefix: "@",
    },
    {
      name: "t3-app",
      prefix: "~",
    },
    {
      name: "next-app-custom-alias",
      prefix: "@custom-alias",
    },
    {
      name: "vite-partial-imports",
      prefix: "#components",
    },
    {
      name: "vite-root-paths",
      prefix: "@",
    },
  ])(`getTsConfigAliasPrefix($name) -> $prefix`, async ({ name, prefix }) => {
    expect(
      await getTsConfigAliasPrefix(getFixturesDir("frameworks", name))
    ).toBe(prefix)
  })

  it("parses JSONC tsconfig files with trailing commas", async () => {
    const cwd = await fsExtra.mkdtemp(
      path.join(tmpdir(), "shadcn-jsonc-tsconfig-")
    )

    try {
      await fsExtra.writeFile(
        path.join(cwd, "tsconfig.json"),
        `{
          // This mirrors the JSONC shape emitted by common TS templates.
          "compilerOptions": {
            "baseUrl": ".",
            "paths": {
              "@/*": ["./src/*"], // trailing comments are valid JSONC.
            },
          },
        }
        `,
        "utf8"
      )

      expect(await getTsConfigAliasPrefix(cwd)).toBe("@")
    } finally {
      await fsExtra.remove(cwd)
    }
  })
})

describe("is TypeScript project", async () => {
  it.each([
    {
      name: "next-app",
      result: true,
    },
    {
      name: "next-app-src",
      result: true,
    },
    {
      name: "next-pages",
      result: true,
    },
    {
      name: "next-pages-src",
      result: true,
    },
    {
      name: "t3-app",
      result: true,
    },
    {
      name: "next-app-js",
      result: false,
    },
  ])(`isTypeScriptProject($name) -> $result`, async ({ name, result }) => {
    expect(await isTypeScriptProject(getFixturesDir("frameworks", name))).toBe(
      result
    )
  })
})
