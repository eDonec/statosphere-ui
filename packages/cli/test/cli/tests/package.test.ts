import { exec } from "node:child_process"
import os from "node:os"
import path from "node:path"
import { promisify } from "node:util"
import { gzipSync } from "node:zlib"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import fs from "../../../src/fs.ts"
import { NEEDED_STATOSPHERE } from "../../../src/registry/constants.ts"

const UI = path.join(import.meta.dirname, "../../../../ui")
const managers = ["npm", "pnpm"] as const
type Manager = (typeof managers)[number]

const run = (command: string, cwd: string, env: NodeJS.ProcessEnv = { ...process.env, CI: "1" }) => promisify(exec)(command, { cwd, env, maxBuffer: 2 ** 26 })

const page = (imports: string, body: string) => `${imports}\n\nexport default function Page() {\n  return <main>${body}</main>;\n}\n`
const sheet = (whole = false) => `@import "tailwindcss" source("./");
@import "@statosphere/ui/styles/ui.css";
@import "@statosphere/ui/styles/style-nova.css";
${whole ? '\n@source "../node_modules/@statosphere/ui/src";\n' : ""}`
const button = 'import { Button } from "@statosphere/ui/button";'
const dialog = 'import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@statosphere/ui/dialog";'
const open = "<Dialog><DialogTrigger render={<Button />}>Open</DialogTrigger><DialogContent><DialogTitle>Hello</DialogTitle></DialogContent></Dialog>"

async function build(site: string, manager: Manager) {
  const { stdout, stderr } = await run(`${manager} run build`, site, process.env)
  const folder = path.join(site, "dist/_stato")
  const css = fs
    .readdirSync(folder)
    .filter((name) => name.endsWith(".css"))
    .map((name) => fs.readFileSync(path.join(folder, name), "utf8"))
    .join("\n")
  const said = (stdout + stderr).split("\n").filter((line) => line.startsWith("@statosphere/ui:"))
  const html = fs.readFileSync(path.join(site, "dist/index.html"), "utf8")
  return { css, said, html, size: gzipSync(css).length }
}

const has = (css: string, name: string) => css.includes(`.cn-${name}`)

describe("a site that imports components of the package", () => {
  let folder: string
  let tarball: string

  beforeAll(async () => {
    folder = await fs.realpath(await fs.mkdtemp(path.join(os.tmpdir(), "stato-ui-package-")))
    await run(`npm pack --ignore-scripts --pack-destination "${folder}"`, UI)
    tarball = path.join(folder, fs.readdirSync(folder).find((name) => name.endsWith(".tgz"))!).replaceAll("\\", "/")
  })

  afterAll(async () => {
    await fs.remove(folder)
  })

  for (const manager of managers) {
    it(`has the styles of those it uses, set up as the README says with ${manager}`, async () => {
      const site = path.join(folder, manager)
      await run(`npx --yes "create-stato-site@^${NEEDED_STATOSPHERE}" ${manager} --style tailwind --pm ${manager} --yes`, folder)
      await run(`${manager} ${manager === "npm" ? "install" : "add"} "statosphere@^${NEEDED_STATOSPHERE}" "${tarball}"`, site)
      const styles = path.join(site, "src/styles.css")
      const index = path.join(site, "src/pages/index.tsx")

      await fs.writeFile(styles, sheet())
      await fs.writeFile(index, page(button, "<Button>Click</Button>"))
      const one = await build(site, manager)
      expect(one.said).toEqual([])
      expect(has(one.css, "button")).toBe(true)
      expect(has(one.css, "dialog-content")).toBe(false)

      await fs.writeFile(index, page(`${button}\n${dialog}`, open))
      const two = await build(site, manager)
      expect(two.said).toEqual([])
      expect(two.html).toContain('data-slot="dialog-content"')
      for (const name of ["button", "dialog-content", "dialog-overlay", "dialog-title"]) expect(has(two.css, name), name).toBe(true)
      for (const name of ["sidebar", "calendar", "select-content"]) expect(has(two.css, name), name).toBe(false)

      await fs.writeFile(styles, sheet(true))
      const all = await build(site, manager)
      expect(all.said).toEqual([])
      expect(has(all.css, "sidebar")).toBe(true)
      expect(one.size).toBeLessThan(two.size)
      expect(two.size).toBeLessThan(all.size / 3)

      await fs.writeFile(styles, sheet())
      await fs.writeFile(path.join(site, "src/late.css"), '@reference "./styles.css";\n.late { @apply p-4; }\n')
      await fs.writeFile(path.join(site, "src/names.ts"), "export const nameOf = (name: string) => `@statosphere/ui/${name}`;\n")
      await fs.writeFile(index, page(`${button}\nimport "../late.css";`, '<Button class="late">Click</Button>'))
      const unsure = await build(site, manager)
      expect(unsure.said).toHaveLength(1)
      expect(unsure.said[0]).toContain("src/names.ts has `@statosphere/ui/${name}`")
      expect(has(unsure.css, "sidebar")).toBe(true)
    }, 600000)

    it(`has the styles of those that a package of its workspace uses, with ${manager}`, async () => {
      const root = path.join(folder, `workspace-${manager}`)
      await fs.ensureDir(path.join(root, "apps"))
      await run(`npx --yes "create-stato-site@^${NEEDED_STATOSPHERE}" site --style tailwind --no-install --yes`, path.join(root, "apps"))
      const site = path.join(root, "apps/site")
      const parts = path.join(root, "packages/parts")
      const ui = `file:${tarball}`
      await fs.ensureDir(path.join(parts, "src"))
      await fs.writeJson(path.join(root, "package.json"), { name: "root", private: true, workspaces: ["apps/*", "packages/*"] })
      await fs.writeFile(path.join(root, "pnpm-workspace.yaml"), "packages:\n  - apps/*\n  - packages/*\nallowBuilds:\n  esbuild: true\n")
      await fs.writeJson(path.join(parts, "package.json"), { name: "parts", version: "1.0.0", type: "module", statosphere: true, exports: { "./*": "./src/*.tsx" }, dependencies: { "@statosphere/ui": ui, statosphere: "*" } })
      await fs.writeFile(path.join(parts, "src/hello.tsx"), `${button}\n${dialog}\n\nexport function Hello() {\n  return ${open};\n}\n`)
      const manifest = await fs.readJson(path.join(site, "package.json"))
      manifest.dependencies = { ...manifest.dependencies, statosphere: `^${NEEDED_STATOSPHERE}`, "@statosphere/ui": ui, parts: manager === "npm" ? "*" : "workspace:*" }
      await fs.writeJson(path.join(site, "package.json"), manifest)
      for (const name of ["node_modules", "package-lock.json", "pnpm-lock.yaml", "pnpm-workspace.yaml"]) await fs.remove(path.join(site, name))
      await run(`${manager} install`, root)

      await fs.writeFile(path.join(site, "src/styles.css"), sheet())
      await fs.writeFile(path.join(site, "src/pages/index.tsx"), page('import { Hello } from "parts/hello";', "<Hello />"))
      const { css, said, html } = await build(site, manager)
      expect(said).toEqual([])
      expect(html).toContain('data-slot="dialog-content"')
      for (const name of ["button", "dialog-content"]) expect(has(css, name), name).toBe(true)
      expect(has(css, "sidebar")).toBe(false)
    }, 600000)
  }
})
