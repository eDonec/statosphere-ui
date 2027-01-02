import { execFile } from "node:child_process"
import { readFileSync } from "node:fs"
import os from "node:os"
import path from "node:path"
import { promisify } from "node:util"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import fs from "../../../src/fs.ts"
import { npxStatoUi } from "../utils/helpers.ts"
import { itOrWaits } from "../utils/waiting.ts"

async function run(cwd: string, ...args: string[]) {
  await promisify(execFile)(process.execPath, args, { cwd, maxBuffer: 2 ** 26 })
}

describe("a StatoSphere site", () => {
  let folder: string

  beforeAll(async () => {
    folder = await fs.realpath(await fs.mkdtemp(path.join(os.tmpdir(), "stato-ui-site-")))
  })

  afterAll(async () => {
    await fs.remove(folder)
  })

  it("is created, takes every component and a block, and builds", async () => {
    const created = await npxStatoUi(
      folder,
      ["init", "--name", "site", "--preset", "nova", "--no-monorepo", "-y"],
      { timeout: 300000 }
    )
    expect(created.exitCode, created.stderr).toBe(0)

    const site = path.join(folder, "site")
    const added = await npxStatoUi(site, ["add", "--all", "-y"], {
      timeout: 300000,
    })
    expect(added.exitCode, added.stderr).toBe(0)
    const block = await npxStatoUi(site, ["add", "login-03", "-y"], {
      timeout: 300000,
    })
    expect(block.exitCode, block.stderr).toBe(0)

    const stato = path.join(site, "node_modules/statosphere/dist/cli/main.js")
    await run(site, stato, "check")
    await run(site, stato, "build")

    const login = await fs.readFile(
      path.join(site, "dist/login/index.html"),
      "utf8"
    )
    expect(login).toContain('data-slot="card"')
    expect(login).toContain("Welcome back")
    expect(login).not.toContain("cn-")
  }, 600000)

  it("finds, shows and takes a chart of the gallery, with chart and all of its parts, and builds", async () => {
    const created = await npxStatoUi(
      folder,
      ["init", "--name", "site-chart", "--preset", "luma", "--no-monorepo", "-y"],
      { timeout: 300000 }
    )
    expect(created.exitCode, created.stderr).toBe(0)
    const site = path.join(folder, "site-chart")

    const found = await npxStatoUi(site, ["search", "@statosphere", "-q", "area chart interactive", "--json"])
    expect(found.exitCode, found.stderr).toBe(0)
    expect(JSON.parse(found.stdout).items[0].name).toBe("chart-area-interactive")
    const viewed = await npxStatoUi(site, ["view", "chart"])
    expect(viewed.exitCode, viewed.stderr).toBe(0)
    const [{ name, files }] = JSON.parse(viewed.stdout)
    expect(name).toBe("chart")
    expect(files.map((file: { target?: string }) => file.target)).toContain("@ui/charts/index.ts")

    const added = await npxStatoUi(site, ["add", "chart-area-interactive", "-y"], { timeout: 300000 })
    expect(added.exitCode, added.stderr).toBe(0)
    const inSite = async (place: string) => (await fs.readdir(path.join(site, "src", place))).sort()
    const inPackage = async (place: string) =>
      (await fs.readdir(path.resolve(import.meta.dirname, "../../../../ui/src", place))).sort()
    expect(await inSite("components/ui/charts")).toEqual(await inPackage("charts"))
    expect(await inSite("lib/chart")).toEqual(await inPackage("lib/chart"))
    expect(await inSite("components/ui")).toEqual(expect.arrayContaining(["card.tsx", "chart.tsx", "charts", "select.tsx"]))
    expect(await fs.readFile(path.join(site, "src/components/chart-area-interactive.tsx"), "utf8")).toContain(
      'from "@/components/ui/charts"'
    )
    await fs.writeFile(
      path.join(site, "src/pages/visitors.tsx"),
      'import Visitors from "@/components/chart-area-interactive";\n\nexport default () => <Visitors />;\n'
    )

    const others = ["bar-interactive", "line-default", "pie-interactive", "pie-simple", "radar-default", "radial-simple", "tooltip-default"].map((name) => `chart-${name}`)
    const more = await npxStatoUi(site, ["add", ...others, "-y"], { timeout: 300000 })
    expect(more.exitCode, more.stderr).toBe(0)
    for (const other of others)
      await fs.writeFile(
        path.join(site, `src/pages/${other}.tsx`),
        `import Shown from "@/components/${other}";\n\nexport default () => <Shown />;\n`
      )

    const stato = path.join(site, "node_modules/statosphere/dist/cli/main.js")
    await run(site, stato, "check")
    await run(site, stato, "build")
    for (const other of others)
      expect(await fs.readFile(path.join(site, `dist/${other}/index.html`), "utf8"), other).toContain('data-slot="chart"')
    const page = await fs.readFile(path.join(site, "dist/visitors/index.html"), "utf8")
    expect(page).toContain('data-slot="chart"')
    expect(page).not.toContain("cn-")
    const sheets = [...page.matchAll(/href="(\/_stato\/[^"]+\.css)"/g)].map(([, href]) =>
      readFileSync(path.join(site, "dist", href), "utf8")
    )
    expect(sheets.join("\n")).toMatch(/\.chart-layer\s*\{[^}]*container-type:\s*size/)
  }, 600000)

  it("is created with pnpm, takes a component, and builds", async () => {
    process.env.npm_config_user_agent = "pnpm/10.0.0"
    const created = await npxStatoUi(
      folder,
      ["init", "--name", "site-pnpm", "--preset", "nova", "--no-monorepo", "-y"],
      { timeout: 300000 }
    ).finally(() => delete process.env.npm_config_user_agent)
    expect(created.exitCode, created.stderr).toBe(0)

    const site = path.join(folder, "site-pnpm")
    expect(await fs.pathExists(path.join(site, "pnpm-lock.yaml"))).toBe(true)
    const styles = await fs.readFile(path.join(site, "src/styles.css"), "utf8")
    expect(styles).toContain("--color-destructive-foreground: var(--destructive-foreground);")
    expect(styles.match(/^ +--destructive-foreground: oklch/gm)).toHaveLength(2)
    const added = await npxStatoUi(site, ["add", "card", "-y"], { timeout: 300000 })
    expect(added.exitCode, added.stderr).toBe(0)
    await fs.writeFile(
      path.join(site, "src/pages/card.tsx"),
      'import { Card } from "@/components/ui/card";\n\nexport default () => <Card>In a card</Card>;\n'
    )

    const stato = path.join(site, "node_modules/statosphere/dist/cli/main.js")
    await run(site, stato, "check")
    await run(site, stato, "build")
    expect(await fs.readFile(path.join(site, "dist/card/index.html"), "utf8")).toContain('data-slot="card"')
  }, 600000)

  it("takes components with pnpm while its build scripts wait for a decision, and says so once", async () => {
    const site = path.join(folder, "site-undecided")
    await fs.copy(path.resolve(import.meta.dirname, "../../../templates/site"), site)
    await fs.remove(path.join(site, "pnpm-workspace.yaml"))
    await fs.writeFile(path.join(site, "pnpm-lock.yaml"), "lockfileVersion: '9.0'\n")

    const told = (output: string) => output.split("pnpm did not run the build scripts of esbuild").length - 1
    for (const [args, file] of [
      [["init", "-y", "--preset", "nova"], "src/lib/utils.ts"],
      [["add", "button", "-y"], "src/components/ui/button.tsx"],
      [["add", "chart", "-y"], "src/components/ui/chart.tsx"],
    ] as const) {
      const ran = await npxStatoUi(site, [...args], { timeout: 300000 })
      expect(ran.exitCode, ran.stdout + ran.stderr).toBe(0)
      expect(await fs.pathExists(path.join(site, file)), file).toBe(true)
      if (args[0] === "init") {
        expect(told(ran.stderr), ran.stderr).toBe(1)
        expect(ran.stderr).toContain("pnpm approve-builds")
      }
    }
    const decided = path.join(site, "pnpm-workspace.yaml")
    if (await fs.pathExists(decided)) {
      expect(await fs.readFile(decided, "utf8")).not.toMatch(/esbuild: true/)
    }
    const stato = path.join(site, "node_modules/statosphere/dist/cli/main.js")
    await run(site, stato, "check")
    await run(site, stato, "build")
  }, 600000)

  for (const manager of ["npm", "pnpm"]) {
    itOrWaits(`site.test.ts > a StatoSphere site > is created as a monorepo with ${manager}, and builds`, async () => {
      const name = `mono-${manager}`
      process.env.npm_config_user_agent = `${manager}/10.0.0`
      const created = await npxStatoUi(
        folder,
        ["init", "--name", name, "--preset", "nova", "--monorepo", "-y"],
        { timeout: 300000 }
      ).finally(() => delete process.env.npm_config_user_agent)
      expect(created.exitCode, created.stderr).toBe(0)

      const root = path.join(folder, name)
      const added = await npxStatoUi(
        root,
        ["add", "card", "-y", "-c", "apps/web"],
        { timeout: 300000 }
      )
      expect(added.exitCode, added.stderr).toBe(0)
      expect(
        await fs.pathExists(
          path.join(root, "packages/ui/src/components/card.tsx")
        )
      ).toBe(true)

      const web = path.join(root, "apps/web")
      await fs.writeFile(
        path.join(web, "src/pages/card.tsx"),
        'import { Card } from "@workspace/ui/components/card";\n\nexport default () => <Card>In a card</Card>;\n'
      )
      const stato = path.join(
        await fs.realpath(path.join(web, "node_modules/statosphere")).catch(() =>
          path.join(root, "node_modules/statosphere")
        ),
        "dist/cli/main.js"
      )
      await run(web, stato, "check")
      await run(web, stato, "build")
      expect(await fs.pathExists(path.join(web, "dist/index.html"))).toBe(true)
      expect(await fs.readFile(path.join(web, "dist/card/index.html"), "utf8")).toContain('data-slot="card"')
    }, 600000)
  }
})
