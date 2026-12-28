import path from "node:path"
import fs from "../../../src/fs.ts"
import { describe, expect, it } from "vitest"

import { createFixtureTestDirectory, npxStatoUi } from "../utils/helpers.ts"

describe("shadcn add edits project config", () => {
  it("installs a font with fontsource and imports it in the css file", async () => {
    const fixturePath = await createFixtureTestDirectory("next-app-init")

    const result = await npxStatoUi(fixturePath, [
      "add",
      "../../fixtures/registry/font-inter.json",
    ])
    expect(result.exitCode, result.stderr).toBe(0)

    const packageJson = await fs.readJson(
      path.join(fixturePath, "package.json")
    )
    expect(packageJson.dependencies).toHaveProperty("@fontsource-variable/inter")
    const css = await fs.readFile(
      path.join(fixturePath, "app/globals.css"),
      "utf8"
    )
    expect(css).toContain('@import "@fontsource-variable/inter";')
    expect(css).toContain("--font-sans: 'Inter Variable', sans-serif;")
  })

  it("merges tailwind.config on Tailwind v3", async () => {
    const fixturePath = await createFixtureTestDirectory("next-app-tailwind-v3")

    for (const item of ["tailwind-v3-accordion", "tailwind-v3-sidebar"]) {
      const result = await npxStatoUi(fixturePath, [
        "add",
        `../../fixtures/registry/${item}.json`,
      ])
      expect(result.exitCode, result.stderr).toBe(0)
    }

    expect(
      await fs.readFile(path.join(fixturePath, "tailwind.config.ts"), "utf8")
    ).toMatchInlineSnapshot(`
      "import type { Config } from "tailwindcss"

      const config = {
        darkMode: ["class"],
        content: [
          './pages/**/*.{ts,tsx}',
          './components/**/*.{ts,tsx}',
          './app/**/*.{ts,tsx}',
          './src/**/*.{ts,tsx}',
      	],
        prefix: "",
        theme: {
        	container: {
        		center: true,
        		padding: '2rem',
        		screens: {
        			'2xl': '1400px'
        		}
        	},
        	extend: {
        		colors: {
        			border: 'hsl(var(--border))',
        			input: 'hsl(var(--input))',
        			ring: 'hsl(var(--ring))',
        			background: 'hsl(var(--background))',
        			foreground: 'hsl(var(--foreground))',
        			primary: {
        				DEFAULT: 'hsl(var(--primary))',
        				foreground: 'hsl(var(--primary-foreground))'
        			},
        			secondary: {
        				DEFAULT: 'hsl(var(--secondary))',
        				foreground: 'hsl(var(--secondary-foreground))'
        			},
        			destructive: {
        				DEFAULT: 'hsl(var(--destructive))',
        				foreground: 'hsl(var(--destructive-foreground))'
        			},
        			muted: {
        				DEFAULT: 'hsl(var(--muted))',
        				foreground: 'hsl(var(--muted-foreground))'
        			},
        			accent: {
        				DEFAULT: 'hsl(var(--accent))',
        				foreground: 'hsl(var(--accent-foreground))'
        			},
        			popover: {
        				DEFAULT: 'hsl(var(--popover))',
        				foreground: 'hsl(var(--popover-foreground))'
        			},
        			card: {
        				DEFAULT: 'hsl(var(--card))',
        				foreground: 'hsl(var(--card-foreground))'
        			},
        			sidebar: {
        				DEFAULT: 'hsl(var(--sidebar-background))',
        				foreground: 'hsl(var(--sidebar-foreground))',
        				primary: 'hsl(var(--sidebar-primary))',
        				'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
        				accent: 'hsl(var(--sidebar-accent))',
        				'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
        				border: 'hsl(var(--sidebar-border))',
        				ring: 'hsl(var(--sidebar-ring))'
        			}
        		},
        		borderRadius: {
        			lg: 'var(--radius)',
        			md: 'calc(var(--radius) - 2px)',
        			sm: 'calc(var(--radius) - 4px)'
        		},
        		keyframes: {
        			'accordion-down': {
        				from: {
        					height: '0'
        				},
        				to: {
        					height: 'var(--radix-accordion-content-height)'
        				}
        			},
        			'accordion-up': {
        				from: {
        					height: 'var(--radix-accordion-content-height)'
        				},
        				to: {
        					height: '0'
        				}
        			}
        		},
        		animation: {
        			'accordion-down': 'accordion-down 0.2s ease-out',
        			'accordion-up': 'accordion-up 0.2s ease-out'
        		}
        	}
        },
        plugins: [require("tailwindcss-animate")],
      } satisfies Config

      export default config
      "
    `)
  })
})
