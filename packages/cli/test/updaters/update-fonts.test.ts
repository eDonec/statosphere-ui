import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { getProjectInfo } from "../../src/get-project-info.ts"
import { massageTreeForFonts } from "../../src/updaters/update-fonts.ts"

vi.mock("../../src/get-project-info.ts", () => ({
  getProjectInfo: vi.fn().mockResolvedValue({
    framework: { name: "vite" },
    isTsx: true,
    isSrcDir: false,
  }),
}))

vi.mock("../../src/spinner.ts", () => ({
  spinner: vi.fn(() => ({
    start: vi.fn().mockReturnThis(),
    succeed: vi.fn(),
    stop: vi.fn(),
    fail: vi.fn(),
  })),
}))

describe("massageTreeForFonts", () => {
  it("should add font @apply to html when no existing css", async () => {
    const tree = {
      fonts: [
        {
          name: "font-inter",
          type: "registry:font" as const,
          font: {
            family: "'Inter Variable', sans-serif",
            provider: "google" as const,
            import: "Inter",
            variable: "--font-sans",
            subsets: ["latin"],
          },
        },
      ],
    } as any

    const result = await massageTreeForFonts(tree, {
      resolvedPaths: { cwd: "/test" },
    } as any)

    expect(result.css!["@layer base"].html).toEqual({
      "@apply font-sans": {},
    })
  })

  it("should preserve existing html css rules when adding font classes", async () => {
    const tree = {
      fonts: [
        {
          name: "font-inter",
          type: "registry:font" as const,
          font: {
            family: "'Inter Variable', sans-serif",
            provider: "google" as const,
            import: "Inter",
            variable: "--font-sans",
            subsets: ["latin"],
          },
        },
      ],
      cssVars: {
        theme: {},
      },
      css: {
        "@layer base": {
          html: {
            "@apply bg-background text-foreground": {},
          },
        },
      },
    } as any

    const result = await massageTreeForFonts(tree, {
      resolvedPaths: { cwd: "/test" },
    } as any)

    expect(result.css!["@layer base"].html).toEqual({
      "@apply bg-background text-foreground font-sans": {},
    })
  })

  it("should combine multiple font classes into a single @apply", async () => {
    const tree = {
      fonts: [
        {
          name: "font-inter",
          type: "registry:font" as const,
          font: {
            family: "'Inter Variable', sans-serif",
            provider: "google" as const,
            import: "Inter",
            variable: "--font-sans",
            subsets: ["latin"],
          },
        },
        {
          name: "font-lora",
          type: "registry:font" as const,
          font: {
            family: "'Lora Variable', serif",
            provider: "google" as const,
            import: "Lora",
            variable: "--font-serif",
            subsets: ["latin"],
          },
        },
      ],
      css: {
        "@layer base": {
          html: {
            "@apply bg-background text-foreground": {},
          },
        },
      },
    } as any

    const result = await massageTreeForFonts(tree, {
      resolvedPaths: { cwd: "/test" },
    } as any)

    expect(result.css!["@layer base"].html).toEqual({
      "@apply bg-background text-foreground font-sans font-serif": {},
    })
  })

  it("should apply font to custom selector", async () => {
    const tree = {
      fonts: [
        {
          name: "font-playfair-display",
          type: "registry:font" as const,
          font: {
            family: "'Playfair Display Variable', serif",
            provider: "google" as const,
            import: "Playfair_Display",
            variable: "--font-heading",
            subsets: ["latin"],
            selector: "h1, h2, h3, h4, h5, h6",
          },
        },
      ],
    } as any

    const result = await massageTreeForFonts(tree, {
      resolvedPaths: { cwd: "/test" },
    } as any)

    expect(result.css!["@layer base"]["h1, h2, h3, h4, h5, h6"]).toEqual({
      "@apply font-heading": {},
    })
    expect(result.css!["@layer base"].html).toBeUndefined()
  })

  it("should handle mixed selectors (default html + custom)", async () => {
    const tree = {
      fonts: [
        {
          name: "font-inter",
          type: "registry:font" as const,
          font: {
            family: "'Inter Variable', sans-serif",
            provider: "google" as const,
            import: "Inter",
            variable: "--font-sans",
            subsets: ["latin"],
          },
        },
        {
          name: "font-playfair-display",
          type: "registry:font" as const,
          font: {
            family: "'Playfair Display Variable', serif",
            provider: "google" as const,
            import: "Playfair_Display",
            variable: "--font-heading",
            subsets: ["latin"],
            selector: "h1, h2, h3, h4, h5, h6",
          },
        },
      ],
    } as any

    const result = await massageTreeForFonts(tree, {
      resolvedPaths: { cwd: "/test" },
    } as any)

    expect(result.css!["@layer base"].html).toEqual({
      "@apply font-sans": {},
    })
    expect(result.css!["@layer base"]["h1, h2, h3, h4, h5, h6"]).toEqual({
      "@apply font-heading": {},
    })
  })

  it("should not auto-apply non-root font roles without a selector", async () => {
    const tree = {
      fonts: [
        {
          name: "font-inter",
          type: "registry:font" as const,
          font: {
            family: "'Inter Variable', sans-serif",
            provider: "google" as const,
            import: "Inter",
            variable: "--font-sans",
            subsets: ["latin"],
          },
        },
        {
          name: "font-heading-playfair-display",
          type: "registry:font" as const,
          font: {
            family: "'Playfair Display Variable', serif",
            provider: "google" as const,
            import: "Playfair_Display",
            variable: "--font-heading",
            subsets: ["latin"],
          },
        },
      ],
    } as any

    const result = await massageTreeForFonts(tree, {
      resolvedPaths: { cwd: "/test" },
    } as any)

    expect(result.css!["@layer base"].html).toEqual({
      "@apply font-sans": {},
    })
    expect(
      Object.values(result.css!["@layer base"]).some((rule) =>
        Object.keys(rule as Record<string, unknown>).some((key) =>
          key.includes("font-heading")
        )
      )
    ).toBe(false)
  })

  it("should install non-variable font using dependency field", async () => {
    const tree = {
      fonts: [
        {
          name: "font-lato",
          type: "registry:font" as const,
          font: {
            family: "'Lato', sans-serif",
            provider: "google" as const,
            import: "Lato",
            variable: "--font-sans",
            weight: ["400", "700"],
            dependency: "@fontsource/lato",
          },
        },
      ],
    } as any

    const result = await massageTreeForFonts(tree, {
      resolvedPaths: { cwd: "/test" },
    } as any)

    expect(result.dependencies).toContain("@fontsource/lato")
    expect(result.dependencies).not.toContain("@fontsource-variable/lato")
    expect(result.css).toHaveProperty('@import "@fontsource/lato"')
    expect(result.cssVars!.theme!["--font-sans"]).toBe("'Lato', sans-serif")
  })

  it("should fall back to @fontsource-variable when no dependency is specified", async () => {
    const tree = {
      fonts: [
        {
          name: "font-inter",
          type: "registry:font" as const,
          font: {
            family: "'Inter Variable', sans-serif",
            provider: "google" as const,
            import: "Inter",
            variable: "--font-sans",
            subsets: ["latin"],
          },
        },
      ],
    } as any

    const result = await massageTreeForFonts(tree, {
      resolvedPaths: { cwd: "/test" },
    } as any)

    expect(result.dependencies).toContain("@fontsource-variable/inter")
    expect(result.css).toHaveProperty('@import "@fontsource-variable/inter"')
  })
})

const interSans = {
  name: "font-inter",
  type: "registry:font" as const,
  font: {
    family: "'Inter Variable', sans-serif",
    provider: "google" as const,
    import: "Inter",
    variable: "--font-sans",
    subsets: ["latin"],
  },
}

const playfairHeading = {
  name: "font-playfair-display",
  type: "registry:font" as const,
  font: {
    family: "'Playfair Display Variable', serif",
    provider: "google" as const,
    import: "Playfair_Display",
    variable: "--font-heading",
    subsets: ["latin"],
    selector: "h1, h2, h3, h4, h5, h6",
  },
}


const VITE_PROJECT_INFO = {
  framework: { name: "vite" },
  isTsx: true,
  isSrcDir: false,
}


describe("massageTreeForFonts (project info)", () => {
  beforeEach(() => {
    vi.mocked(getProjectInfo).mockClear()
  })

  afterEach(() => {
    vi.mocked(getProjectInfo).mockReset()
    vi.mocked(getProjectInfo).mockResolvedValue(VITE_PROJECT_INFO as any)
  })

  it("returns the tree unchanged without fonts", async () => {
    const tree = { fonts: [], css: {} } as any

    const result = await massageTreeForFonts(tree, {
      resolvedPaths: { cwd: "/test" },
    } as any)

    expect(result).toBe(tree)
    expect(result).toEqual({ fonts: [], css: {} })
    expect(getProjectInfo).not.toHaveBeenCalled()
  })

  it("returns the tree unchanged when project info is unavailable", async () => {
    vi.mocked(getProjectInfo).mockResolvedValueOnce(null)
    const tree = { fonts: [interSans] } as any

    const result = await massageTreeForFonts(tree, {
      resolvedPaths: { cwd: "/test" },
    } as any)

    expect(result).toBe(tree)
    expect(result).toEqual({ fonts: [interSans] })
  })

})
