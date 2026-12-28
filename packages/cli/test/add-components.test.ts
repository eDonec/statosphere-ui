import { logger } from "../src/logger.ts"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { addComponents, validateFilesTarget } from "../src/add-components.ts"

const {
  mockGetRegistryItems,
  mockResolveRegistryTree,
  mockUpdateDependencies,
  mockUpdateTailwindConfig,
  mockUpdateEnvVars,
  mockUpdateFonts,
  mockUpdateFiles,
  mockUpdateCss,
  mockGetWorkspaceConfig,
  mockGetProjectTailwindVersionFromConfig,
  mockMassageTreeForFonts,
  spinnerInstance,
} = vi.hoisted(() => {
  const spinner = {
    start: vi.fn(),
    succeed: vi.fn(),
    fail: vi.fn(),
    stop: vi.fn(),
    info: vi.fn(),
  }
  spinner.start.mockReturnValue(spinner)

  return {
    mockGetRegistryItems: vi.fn(),
    mockResolveRegistryTree: vi.fn(),
    mockUpdateDependencies: vi.fn(),
    mockUpdateTailwindConfig: vi.fn(),
    mockUpdateEnvVars: vi.fn(),
    mockUpdateFonts: vi.fn(),
    mockUpdateFiles: vi.fn(),
    mockUpdateCss: vi.fn(),
    mockGetWorkspaceConfig: vi.fn(),
    mockGetProjectTailwindVersionFromConfig: vi.fn(),
    mockMassageTreeForFonts: vi.fn(),
    spinnerInstance: spinner,
  }
})

vi.mock("../src/registry/api.ts", () => ({
  getRegistryItems: mockGetRegistryItems,
}))

vi.mock("../src/registry/config.ts", () => ({
  configWithDefaults: vi.fn((config) => config),
}))

vi.mock("../src/registry/resolver.ts", () => ({
  resolveRegistryTree: mockResolveRegistryTree,
}))

vi.mock("../src/get-config.ts", async () => {
  const actual =
    await vi.importActual<typeof import("../src/get-config.ts")>("../src/get-config.ts")

  return {
    ...actual,
    getWorkspaceConfig: mockGetWorkspaceConfig,
  }
})

vi.mock("../src/get-project-info.ts", () => ({
  getProjectTailwindVersionFromConfig: mockGetProjectTailwindVersionFromConfig,
}))

vi.mock("../src/updaters/update-dependencies.ts", () => ({
  updateDependencies: mockUpdateDependencies,
}))

vi.mock("../src/updaters/update-tailwind-config.ts", () => ({
  updateTailwindConfig: mockUpdateTailwindConfig,
}))

vi.mock("../src/updaters/update-env-vars.ts", () => ({
  updateEnvVars: mockUpdateEnvVars,
}))

vi.mock("../src/updaters/update-fonts.ts", () => ({
  massageTreeForFonts: mockMassageTreeForFonts,
  updateFonts: mockUpdateFonts,
}))

vi.mock("../src/updaters/update-files.ts", () => ({
  updateFiles: mockUpdateFiles,
}))

vi.mock("../src/updaters/update-css.ts", () => ({
  updateCss: mockUpdateCss,
}))

vi.mock("../src/spinner.ts", () => ({
  spinner: vi.fn(() => spinnerInstance),
}))

vi.mock("../src/logger.ts", () => ({
  logger: {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
    log: vi.fn(),
  },
}))

describe("addComponents", () => {
  beforeEach(() => {
    vi.clearAllMocks()

    spinnerInstance.start.mockReturnValue(spinnerInstance)
    mockGetWorkspaceConfig.mockResolvedValue(null)
    mockGetProjectTailwindVersionFromConfig.mockResolvedValue("v4")
    mockMassageTreeForFonts.mockImplementation(async (tree) => tree)
    mockUpdateDependencies.mockResolvedValue(undefined)
    mockUpdateTailwindConfig.mockResolvedValue(undefined)
    mockUpdateEnvVars.mockResolvedValue(undefined)
    mockUpdateFonts.mockResolvedValue(undefined)
    mockUpdateFiles.mockResolvedValue({
      filesCreated: [],
      filesUpdated: [],
      filesSkipped: [],
    })
    mockUpdateCss.mockResolvedValue(undefined)
  })

  it("throws when registry items cannot be resolved", async () => {
    mockResolveRegistryTree.mockResolvedValue(null)

    await expect(
      addComponents(
        ["missing"],
        { resolvedPaths: { cwd: "/test/project" } } as any,
        { silent: true }
      )
    ).rejects.toThrow("Failed to fetch components from registry.")

    expect(spinnerInstance.fail).toHaveBeenCalledOnce()
  })

  it("passes non-interactive mode to prompt-capable updaters", async () => {
    mockResolveRegistryTree.mockResolvedValue({
      dependencies: ["example"],
      devDependencies: [],
      files: [
        {
          path: "registry/default/ui/button.tsx",
          type: "registry:ui",
          content: "export function Button() {}",
        },
      ],
    })

    await addComponents(
      ["button"],
      {
        resolvedPaths: {
          cwd: "/test/project",
        },
      } as any,
      {
        interactive: false,
        silent: true,
      }
    )

    expect(mockUpdateDependencies).toHaveBeenCalledWith(
      ["example"],
      [],
      expect.any(Object),
      expect.objectContaining({ interactive: false })
    )
    expect(mockUpdateFiles).toHaveBeenCalledWith(
      expect.any(Array),
      expect.any(Object),
      expect.objectContaining({ interactive: false })
    )
  })

  it("leaves the warning for a skipped tailwind config to updateTailwindConfig", async () => {
    mockResolveRegistryTree.mockResolvedValue({
      dependencies: [],
      devDependencies: [],
      files: [],
      tailwind: { config: { theme: { extend: { colors: {} } } } },
    })
    mockUpdateTailwindConfig.mockResolvedValue(
      "Skipped tailwind.config.ts: could not parse it. Add darkMode and theme.extend.colors to it manually."
    )

    await addComponents(
      ["sidebar"],
      { resolvedPaths: { cwd: "/test/project" } } as any,
      { silent: false }
    )

    expect(mockUpdateTailwindConfig).toHaveBeenCalledWith(
      { theme: { extend: { colors: {} } } },
      expect.any(Object),
      expect.objectContaining({ silent: false })
    )
    expect(logger.warn).not.toHaveBeenCalled()
  })

  it("reuses a pre-resolved registry tree", async () => {
    const resolvedTree = {
      dependencies: [],
      devDependencies: [],
      files: [],
      cssVars: {},
    }

    await addComponents(
      ["button"],
      {
        resolvedPaths: {
          cwd: "/test/project",
        },
      } as any,
      {
        resolvedTree,
        silent: true,
      }
    )

    expect(mockResolveRegistryTree).not.toHaveBeenCalled()
    expect(mockGetRegistryItems).not.toHaveBeenCalled()
    expect(mockUpdateFiles).toHaveBeenCalledWith(
      resolvedTree.files,
      expect.any(Object),
      expect.any(Object)
    )
  })

  it("passes pending heading font markers into updateFiles before CSS is written", async () => {
    mockResolveRegistryTree.mockResolvedValue({
      dependencies: [],
      devDependencies: [],
      files: [
        {
          path: "registry/base-nova/ui/card.tsx",
          target: "components/ui/card.tsx",
          type: "registry:ui",
          content: `export function CardTitle() { return <div className="cn-font-heading" /> }`,
        },
      ],
      fonts: [
        {
          name: "font-heading-inter",
          type: "registry:font",
          font: {
            family: "'Inter Variable', sans-serif",
            provider: "google",
            import: "Inter",
            variable: "--font-heading",
            subsets: ["latin"],
            dependency: "@fontsource-variable/inter",
          },
        },
      ],
      cssVars: {
        theme: {
          "--font-heading": "var(--font-heading)",
        },
      },
    })

    await addComponents(
      ["card"],
      {
        style: "base-nova",
        rsc: true,
        tsx: true,
        tailwind: {
          baseColor: "neutral",
        },
        aliases: {
          components: "@/components",
          utils: "@/lib/utils",
          ui: "@/components/ui",
          lib: "@/lib",
          hooks: "@/hooks",
        },
        resolvedPaths: {
          cwd: "/test/project",
          tailwindCss: "/test/project/app/globals.css",
          tailwindConfig: "/test/project/tailwind.config.js",
          utils: "/test/project/lib/utils.ts",
          components: "/test/project/components",
          lib: "/test/project/lib",
          hooks: "/test/project/hooks",
          ui: "/test/project/components/ui",
        },
      } as any,
      {
        silent: true,
        overwriteCssVars: false,
      }
    )

    expect(mockUpdateFiles).toHaveBeenCalledOnce()
    expect(mockUpdateFiles.mock.calls[0]?.[2]?.supportedFontMarkers).toEqual([
      "cn-font-heading",
    ])
    expect(mockUpdateFiles.mock.invocationCallOrder[0]).toBeLessThan(
      mockUpdateCss.mock.invocationCallOrder[0]
    )
  })
})

describe("validateFilesTarget", () => {
  type File = Parameters<typeof validateFilesTarget>[0][number]
  const cwd = "/project"

  const rejectedCases = [
    [
      "rejects target-less file whose path escapes root",
      { type: "registry:ui", path: "ui/../../../../etc/evil.tsx" },
    ],
    [
      "rejects target-less file with absolute escaping path",
      { type: "registry:lib", path: "/etc/evil.ts" },
    ],
    [
      "still rejects unsafe target",
      { type: "registry:file", path: "x", target: "../../etc/evil" },
    ],
  ] satisfies Array<[string, File]>

  it.each(rejectedCases)("%s", (_name, file) => {
    expect(() => validateFilesTarget([file], cwd)).toThrow(/unsafe file path/)
  })

  const allowedCases = [
    [
      "allows normal target-less file",
      { type: "registry:ui", path: "ui/button.tsx" },
    ],
    [
      "allows normal nested target-less path",
      { type: "registry:ui", path: "registry/new-york-v4/ui/button.tsx" },
    ],
    [
      "allows safe target",
      { type: "registry:file", path: "x", target: "components/ui/x.tsx" },
    ],
  ] satisfies Array<[string, File]>

  it.each(allowedCases)("%s", (_name, file) => {
    expect(() => validateFilesTarget([file], cwd)).not.toThrow()
  })
})
