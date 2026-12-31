import { execFileSync } from "node:child_process"
import os from "node:os"
import path from "node:path"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import fs from "../../../src/fs.ts"
import { npxStatoUi } from "../utils/helpers.ts"
import { itOrWaits } from "../utils/waiting.ts"

function run(cwd: string, ...args: string[]) {
  return execFileSync(process.execPath, args, { cwd, encoding: "utf8" })
}

describe("a StatoSphere site", () => {
  let folder: string

  beforeAll(async () => {
    folder = await fs.mkdtemp(path.join(os.tmpdir(), "stato-ui-site-"))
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
    run(site, stato, "check")
    run(site, stato, "build")

    const login = await fs.readFile(
      path.join(site, "dist/login/index.html"),
      "utf8"
    )
    expect(login).toContain('data-slot="card"')
    expect(login).toContain("Welcome back")
    expect(login).not.toContain("cn-")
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
    run(site, stato, "check")
    run(site, stato, "build")
    expect(await fs.readFile(path.join(site, "dist/card/index.html"), "utf8")).toContain('data-slot="card"')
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
      run(web, stato, "check")
      run(web, stato, "build")
      expect(await fs.pathExists(path.join(web, "dist/index.html"))).toBe(true)
      expect(await fs.readFile(path.join(web, "dist/card/index.html"), "utf8")).toContain('data-slot="card"')
    }, 600000)
  }
})
