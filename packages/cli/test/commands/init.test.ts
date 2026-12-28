import { mkdir, mkdtemp, rm } from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import { preFlightInit } from "../../src/preflights/preflight-init.ts"
import { templates } from "../../src/templates/index.ts"
import { createProject } from "../../src/utils/create-project.ts"
import { MISSING_DIR_OR_EMPTY_PROJECT } from "../../src/utils/errors.ts"
import { ensureRegistriesInConfig } from "../../src/utils/registries.ts"
import { addComponents } from "../../src/add-components.ts"
import {
  getProjectConfig,
  getProjectInfo,
  getProjectTailwindVersionFromConfig,
} from "../../src/get-project-info.ts"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { applyInitUrlOptions, init, initOptionsSchema, runInit } from "../../src/commands/init.ts"

vi.mock("../../src/preflights/preflight-init.ts", () => ({
  preFlightInit: vi.fn(),
}))

vi.mock("../../src/utils/create-project.ts", () => ({
  createProject: vi.fn(),
}))

vi.mock("../../src/add-components.ts", () => ({
  addComponents: vi.fn(),
}))

vi.mock("../../src/utils/registries.ts", () => ({
  ensureRegistriesInConfig: vi.fn(),
}))

vi.mock("../../src/registry/api.ts", () => ({
  getRegistryBaseColors: vi.fn().mockResolvedValue([
    {
      label: "Zinc",
      name: "zinc",
    },
  ]),
}))

vi.mock("../../src/utils/registry-api.ts", () => ({
  getRegistryStyles: vi.fn().mockResolvedValue([
    {
      label: "New York",
      name: "new-york",
    },
  ]),
}))

vi.mock("../../src/get-config.ts", () => ({
  DEFAULT_COMPONENTS: "@/components",
  DEFAULT_TAILWIND_CONFIG: "tailwind.config.js",
  DEFAULT_TAILWIND_CSS: "app/globals.css",
  DEFAULT_UTILS: "@/lib/utils",
  explorer: {
    clearCaches: vi.fn(),
  },
  getConfig: vi.fn(),
  getWorkspaceConfig: vi.fn().mockResolvedValue(null),
  resolveConfigPaths: vi.fn(
    async (cwd: string, config: Record<string, unknown>) => ({
      ...config,
      resolvedPaths: {
        cwd,
        tailwindConfig: path.resolve(cwd, "tailwind.config.js"),
        tailwindCss: path.resolve(cwd, "src/index.css"),
        utils: path.resolve(cwd, "src/lib/utils.ts"),
        components: path.resolve(cwd, "src/components"),
        lib: path.resolve(cwd, "src/lib"),
        hooks: path.resolve(cwd, "src/hooks"),
        ui: path.resolve(cwd, "src/components/ui"),
      },
    })
  ),
}))

vi.mock("../../src/get-project-info.ts", () => ({
  getProjectComponents: vi.fn().mockResolvedValue([]),
  getProjectConfig: vi.fn(),
  getProjectInfo: vi.fn(),
  getProjectTailwindVersionFromConfig: vi.fn(),
}))

vi.mock("../../src/logger.ts", () => ({
  logger: {
    break: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
    log: vi.fn(),
    warn: vi.fn(),
  },
}))

vi.mock("../../src/spinner.ts", () => ({
  spinner: vi.fn(() => ({
    fail: vi.fn(),
    start: vi.fn().mockReturnThis(),
    succeed: vi.fn(),
  })),
}))

vi.mock("../../src/highlighter.ts", () => ({
  highlighter: {
    error: (value: string) => value,
    info: (value: string) => value,
    success: (value: string) => value,
    warn: (value: string) => value,
  },
}))

vi.mock("prompts", () => ({
  default: vi.fn(),
}))

const projectInfo = {
  framework: {
    label: "Vite",
    links: {},
    name: "vite",
  },
  frameworkVersion: null,
  isRSC: false,
  isSrcDir: true,
  isTsx: true,
  tailwindConfigFile: null,
  tailwindCssFile: "src/index.css",
  tailwindVersion: "v4",
  aliasPrefix: "@",
}

function createProjectConfig(cwd: string) {
  return {
    $schema: "https://ui.statosphere.dev/schema.json",
    style: "new-york",
    rsc: false,
    tsx: true,
    tailwind: {
      config: "",
      css: "src/index.css",
      baseColor: "zinc",
      cssVariables: true,
      prefix: "",
    },
    iconLibrary: "lucide",
    rtl: false,
    aliases: {
      components: "@/components",
      ui: "@/components/ui",
      hooks: "@/hooks",
      lib: "@/lib",
      utils: "@/lib/utils",
    },
    resolvedPaths: {
      cwd,
      tailwindConfig: "",
      tailwindCss: path.resolve(cwd, "src/index.css"),
      utils: path.resolve(cwd, "src/lib/utils.ts"),
      components: path.resolve(cwd, "src/components"),
      lib: path.resolve(cwd, "src/lib"),
      hooks: path.resolve(cwd, "src/hooks"),
      ui: path.resolve(cwd, "src/components/ui"),
    },
  }
}

function createInitOptions(cwd: string) {
  return {
    cwd,
    yes: true,
    defaults: true,
    force: false,
    reinstall: false,
    silent: true,
    isNewProject: false,
    cssVariables: true,
    installStyleIndex: true,
    template: "vite",
  } as Parameters<typeof runInit>[0]
}

describe("runInit", () => {
  let cwd: string
  let originalPostInit: typeof templates.vite.postInit

  beforeEach(async () => {
    cwd = await mkdtemp(path.join(os.tmpdir(), "shadcn-init-test-"))
    originalPostInit = templates.vite.postInit

    vi.mocked(getProjectInfo).mockResolvedValue(projectInfo as any)
    vi.mocked(getProjectTailwindVersionFromConfig).mockResolvedValue("v4")
    vi.mocked(getProjectConfig).mockImplementation(async (projectCwd) =>
      createProjectConfig(projectCwd)
    )
    vi.mocked(ensureRegistriesInConfig).mockImplementation(
      async (_components, config) => ({
        config,
        newRegistries: [],
        discoveredRegistries: {},
        packageJsonRegistries: {},
      })
    )
    vi.mocked(addComponents).mockResolvedValue(undefined)
  })

  afterEach(async () => {
    templates.vite.postInit = originalPostInit
    vi.clearAllMocks()
    await rm(cwd, { recursive: true, force: true })
  })

  it("does not run template postInit for existing projects with an explicit template", async () => {
    const postInit = vi.fn()
    templates.vite.postInit = postInit
    vi.mocked(preFlightInit).mockResolvedValue({
      errors: {},
      projectInfo: projectInfo as any,
    })

    await runInit(createInitOptions(cwd))

    expect(postInit).not.toHaveBeenCalled()
  })

  it("runs template postInit after creating a new project", async () => {
    const projectPath = path.join(cwd, "vite-app")
    await mkdir(projectPath)
    const postInit = vi.fn()
    templates.vite.postInit = postInit
    vi.mocked(preFlightInit).mockResolvedValue({
      errors: {
        [MISSING_DIR_OR_EMPTY_PROJECT]: true,
      },
      projectInfo: null,
    })
    vi.mocked(createProject).mockResolvedValue({
      projectPath,
      projectName: "vite-app",
      template: "vite",
    })

    await runInit(createInitOptions(cwd))

    expect(postInit).toHaveBeenCalledWith({ projectPath })
  })

  it("does not run template postInit when isNewProject is true but createProject was skipped", async () => {
    const postInit = vi.fn()
    templates.vite.postInit = postInit

    await runInit({
      ...createInitOptions(cwd),
      skipPreflight: true,
      isNewProject: true,
    })

    expect(createProject).not.toHaveBeenCalled()
    expect(postInit).not.toHaveBeenCalled()
  })
})

describe("init options", () => {
  it("accepts aria as a base", () => {
    const result = initOptionsSchema.parse({
      ...createInitOptions("/tmp/project"),
      base: "aria",
    })

    expect(result.base).toBe("aria")
    expect(init.helpInformation().replace(/\s+/g, " ")).toContain(
      "(base, radix, aria, ui-sdk)"
    )
  })

  it("accepts ui-sdk as a base", () => {
    const result = initOptionsSchema.parse({
      ...createInitOptions("/tmp/project"),
      base: "ui-sdk",
    })

    expect(result.base).toBe("ui-sdk")
  })

  it("parses pointer flags", () => {
    const result = initOptionsSchema.parse({
      ...createInitOptions("/tmp/project"),
      pointer: true,
    })

    expect(result.pointer).toBe(true)
  })

  it("applies pointer to raw init urls", () => {
    const url = applyInitUrlOptions(
      new URL("https://ui.statosphere.dev/init?preset=a0"),
      { pointer: true }
    )

    expect(url.searchParams.get("pointer")).toBe("true")
  })

  it("removes pointer from raw init urls when disabled", () => {
    const url = applyInitUrlOptions(
      new URL("https://ui.statosphere.dev/init?preset=a0&pointer=true"),
      { pointer: false }
    )

    expect(url.searchParams.has("pointer")).toBe(false)
  })
})
