import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import {
  formatMonorepoMessage,
  getMonorepoTargets,
  isMonorepoRoot,
} from "../../src/get-monorepo-info.ts"
import { getPackageManager } from "../../src/get-package-manager.ts"
import { execa } from "../../src/run.ts"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { readTailwindCss } from "../../scripts/tailwind.ts"
import { runEject, TAILWIND_IMPORT } from "../../src/commands/eject.ts"

vi.mock("../../src/run.ts", () => ({
  execa: vi.fn(),
}))

vi.mock("../../src/get-package-manager.ts", () => ({
  getPackageManager: vi.fn().mockResolvedValue("pnpm"),
}))

vi.mock(
  "../../src/get-monorepo-info.ts",
  async (importOriginal) => {
    const actual =
      await importOriginal<
        typeof import("../../src/get-monorepo-info.ts")
      >()
    return {
      ...actual,
      formatMonorepoMessage: vi.fn(),
      getMonorepoTargets: vi.fn().mockResolvedValue([]),
      isMonorepoRoot: vi.fn().mockResolvedValue(false),
    }
  }
)

vi.mock("../../src/spinner.ts", () => ({
  spinner: vi.fn(() => ({
    start: vi.fn().mockReturnThis(),
    succeed: vi.fn(),
  })),
}))

vi.mock("../../src/logger.ts", () => ({
  logger: {
    break: vi.fn(),
    error: vi.fn(),
    log: vi.fn(),
    warn: vi.fn(),
  },
}))

const fixtureConfig = {
  $schema: "https://ui.statosphere.dev/schema.json",
  style: "base-nova",
  rsc: true,
  tsx: true,
  tailwind: {
    config: "",
    css: "app/globals.css",
    baseColor: "neutral",
    cssVariables: true,
  },
  aliases: {
    components: "@/components",
    utils: "@/lib/utils",
    ui: "@/components/ui",
    lib: "@/lib",
    hooks: "@/hooks",
  },
}

const tailwindCss = readTailwindCss()

const fixtureTsconfig = {
  compilerOptions: {
    baseUrl: ".",
    paths: {
      "@/*": ["./*"],
    },
  },
}

const baseCss = `@import "tailwindcss";
@import "tw-animate-css";
@import "@statosphere/ui-cli/tailwind.css";

@layer base {
  body {
    @apply bg-background text-foreground;
  }
}
`

describe("runEject", () => {
  let tempDir: string

  beforeEach(async () => {
    vi.clearAllMocks()
    vi.mocked(getPackageManager).mockResolvedValue("pnpm")
    tempDir = await mkdtemp(path.join(os.tmpdir(), "shadcn-eject-"))
  })

  afterEach(async () => {
    await rm(tempDir, { recursive: true, force: true })
  })

  async function setupProject(
    cssContent: string,
    packageJson: Record<string, unknown> = {
      name: "test-app",
      dependencies: {
        "@statosphere/ui-cli": "^4.8.3",
      },
    }
  ) {
    await writeFile(
      path.join(tempDir, "components.json"),
      JSON.stringify(fixtureConfig, null, 2)
    )
    await writeFile(
      path.join(tempDir, "tsconfig.json"),
      JSON.stringify(fixtureTsconfig, null, 2)
    )
    await mkdir(path.join(tempDir, "app"), { recursive: true })
    const installed = path.join(tempDir, "node_modules/@statosphere/ui-cli/dist")
    await mkdir(installed, { recursive: true })
    await writeFile(path.join(installed, "tailwind.css"), tailwindCss)
    await writeFile(path.join(tempDir, "app", "globals.css"), cssContent)
    await writeFile(
      path.join(tempDir, "package.json"),
      JSON.stringify(packageJson, null, 2)
    )
  }

  it("inlines @statosphere/ui-cli/tailwind.css and removes the dependency", async () => {
    await setupProject(baseCss)

    await runEject({
      cwd: tempDir,
      yes: true,
      silent: true,
    })

    const output = await readFile(
      path.join(tempDir, "app", "globals.css"),
      "utf8"
    )
    expect(output).not.toMatch(TAILWIND_IMPORT)
    expect(output).toContain('@import "tailwindcss";')
    expect(output).toContain('@import "tw-animate-css";')
    expect(output).toContain("/* ejected from @statosphere/ui-cli@4.8.3 */")
    expect(output).toContain(tailwindCss.trim())
    expect(output).toContain("@utility anchored {")
    expect(output).toContain("@layer base")
    expect(output).toContain("@apply bg-background text-foreground;")
    expect(execa).toHaveBeenCalledWith("pnpm", ["remove", "@statosphere/ui-cli"], {
      cwd: tempDir,
    })
  })

  it("removes the CLI from devDependencies", async () => {
    await setupProject(baseCss, {
      name: "test-app",
      devDependencies: {
        "@statosphere/ui-cli": "^4.8.3",
      },
    })

    await runEject({
      cwd: tempDir,
      yes: true,
      silent: true,
    })

    const output = await readFile(
      path.join(tempDir, "app", "globals.css"),
      "utf8"
    )

    expect(output).toContain("/* ejected from @statosphere/ui-cli@4.8.3 */")
    expect(execa).toHaveBeenCalledWith("pnpm", ["remove", "@statosphere/ui-cli"], {
      cwd: tempDir,
    })
  })

  it("skips dependency removal when the CLI is not in package.json", async () => {
    await setupProject(baseCss, {
      name: "test-app",
      dependencies: {},
    })

    await runEject({
      cwd: tempDir,
      yes: true,
      silent: true,
    })

    expect(execa).not.toHaveBeenCalled()
  })

  it("removes the CLI from package.json for deno", async () => {
    vi.mocked(getPackageManager).mockResolvedValue("deno")
    await setupProject(baseCss)

    await runEject({
      cwd: tempDir,
      yes: true,
      silent: true,
    })

    const packageJson = JSON.parse(
      await readFile(path.join(tempDir, "package.json"), "utf8")
    )

    expect(packageJson.dependencies?.["@statosphere/ui-cli"]).toBeUndefined()
    expect(execa).not.toHaveBeenCalled()
  })

  it("exits when @statosphere/ui-cli/tailwind.css is not imported", async () => {
    await setupProject(`@import "tailwindcss";
@import "tw-animate-css";
`)

    const exit = vi.spyOn(process, "exit").mockImplementation((() => {
      throw new Error("process.exit")
    }) as never)

    await expect(
      runEject({
        cwd: tempDir,
        yes: true,
        silent: true,
      })
    ).rejects.toThrow("process.exit")

    exit.mockRestore()
  })

  it("shows monorepo suggestions when run from a monorepo root", async () => {
    vi.mocked(isMonorepoRoot).mockResolvedValue(true)
    vi.mocked(getMonorepoTargets).mockResolvedValue([
      { name: "packages/ui", hasConfig: true },
      { name: "apps/web", hasConfig: true },
    ])

    const exit = vi.spyOn(process, "exit").mockImplementation((() => {
      throw new Error("process.exit")
    }) as never)

    await expect(
      runEject({
        cwd: tempDir,
        yes: true,
        silent: true,
      })
    ).rejects.toThrow("process.exit")

    expect(formatMonorepoMessage).toHaveBeenCalledWith("eject", [
      { name: "packages/ui", hasConfig: true },
      { name: "apps/web", hasConfig: true },
    ])

    exit.mockRestore()
  })
})
