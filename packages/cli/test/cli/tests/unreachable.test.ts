import { createServer, type Server } from "node:http"
import type { AddressInfo } from "node:net"
import path from "node:path"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import fs from "../../../src/fs.ts"
import { createFixtureTestDirectory, npxStatoUi, runCommand } from "../utils/helpers.ts"
import { TEMP_DIR } from "../utils/setup.ts"

const NOWHERE = "http://127.0.0.1:59998/r"
const TEMPLATES = path.join(import.meta.dirname, "../../../templates")

async function read(folder: string) {
  const files: Record<string, string> = {}
  for (const entry of await fs.readdir(folder, { recursive: true, withFileTypes: true })) {
    if (entry.isFile() && !entry.parentPath.includes("node_modules")) {
      const file = path.join(entry.parentPath, entry.name)
      files[path.relative(folder, file)] = await fs.readFile(file, "utf8")
    }
  }
  return files
}

function run(cwd: string, args: string[], address = NOWHERE) {
  return runCommand(cwd, args, {
    env: { REGISTRY_URL: address, STATO_UI_TEMPLATE_DIR: TEMPLATES },
    timeout: 60000,
  })
}

async function refuses(cwd: string, args: string[], address = NOWHERE) {
  const before = await read(cwd)
  const { stdout, stderr, exitCode } = await run(cwd, args, address)
  const output = stdout + stderr
  expect(exitCode, output).toBe(1)
  expect(output).toContain(`No registry answers at ${address}`)
  expect(output).toContain("REGISTRY_URL")
  expect(output).toContain("npm install @statosphere/ui")
  expect(output).not.toContain("open an issue")
  expect(output).not.toContain("previous version")
  expect(await read(cwd)).toEqual(before)
  return output
}

describe("a registry that cannot be reached", () => {
  let empty: string
  let site: string
  let ready: string

  beforeAll(async () => {
    empty = path.join(TEMP_DIR, "unreachable-empty")
    await fs.ensureDir(empty)
    site = await createFixtureTestDirectory("vite-app")
    ready = await createFixtureTestDirectory("vite-app")
    const { exitCode, stderr } = await npxStatoUi(ready, ["init", "--defaults"])
    expect(exitCode, stderr).toBe(0)
  })

  it("starts no site", async () => {
    await refuses(empty, ["init", "--name", "one", "--defaults", "--no-monorepo"])
    await refuses(empty, ["init", "--name", "two", "--preset", "nova", "--monorepo"])
    await refuses(empty, ["add", "button", "-y"])
  })

  it("leaves a site without components.json as it was", async () => {
    await refuses(site, ["init", "--defaults"])
    await refuses(site, ["init", "--preset", "luma", "badge"])
    await refuses(site, ["add", "button", "-y"])
  })

  it("leaves a site with components.json as it was", async () => {
    await refuses(ready, ["init", "--defaults", "--force"])
    await refuses(ready, ["add", "badge", "-y"])
    await refuses(ready, ["add", "badge", "--dry-run"])
    await refuses(ready, ["add", "--all", "-y"])
    await refuses(ready, ["apply", "luma", "-y"])
    await refuses(ready, ["migrate", "icons", "-y", "--to", "tabler"])
    await refuses(ready, ["migrate", "base-color", "-y", "--to", "zinc"])
  })

  it("is named by the commands that only read", async () => {
    await refuses(ready, ["search", "@statosphere"])
    await refuses(ready, ["view", "button"])
    await refuses(ready, ["docs", "button"])
    await refuses(ready, ["registry", "add", "@somebody"])
  })

  it("is not needed by the others", async () => {
    for (const args of [["info"], ["migrate", "--list"], ["migrate", "rtl", "-y"]]) {
      const { stdout, stderr, exitCode } = await run(ready, args)
      expect(exitCode, stdout + stderr).toBe(0)
    }
    const { stdout, stderr } = await run(ready, ["info", "--json"])
    expect(JSON.parse(stdout).components).toBeNull()
    expect(stderr).toContain(`No registry answers at ${NOWHERE}`)
  })

  it("is not needed for an item from a file", async () => {
    const item = path.join(ready, "note.json")
    await fs.writeJson(item, {
      name: "note",
      type: "registry:ui",
      files: [{ path: "ui/note.tsx", type: "registry:ui", content: "export const Note = () => <p>Note</p>\n" }],
    })
    const { stdout, stderr, exitCode } = await run(ready, ["add", "./note.json", "-y"])
    await fs.remove(item)
    expect(exitCode, stdout + stderr).toBe(0)
    expect(Object.keys(await read(ready)).some((file) => file.endsWith(path.join("ui", "note.tsx")))).toBe(true)
  })

  it("points to components.json when the registry is not ours", async () => {
    const config = path.join(ready, "components.json")
    const before = await fs.readFile(config, "utf8")
    await fs.writeJson(config, { ...JSON.parse(before), registries: { "@acme": "http://127.0.0.1:59998/acme/{name}.json" } })
    const { stdout, stderr, exitCode } = await run(ready, ["add", "@acme/hero", "-y"])
    await fs.writeFile(config, before)
    const output = stdout + stderr
    expect(exitCode).toBe(1)
    expect(output).toContain("No registry answers at http://127.0.0.1:59998/acme/hero.json")
    expect(output).toContain("components.json")
    expect(output).not.toContain("npm install @statosphere/ui")
  })

  describe("because something else answers there", () => {
    let server: Server
    let address: string

    beforeAll(async () => {
      server = createServer((_, response) => {
        response.writeHead(200, { "content-type": "text/html" }).end("<!doctype html><title>Soon</title>")
      })
      await new Promise<void>((done) => server.listen(0, "127.0.0.1", done))
      address = `http://127.0.0.1:${(server.address() as AddressInfo).port}/r`
    })

    afterAll(() => {
      server.close()
      server.closeAllConnections()
    })

    it("is said too", async () => {
      expect(await refuses(empty, ["init", "--name", "three", "--defaults", "--no-monorepo"], address)).toContain("not JSON")
      expect(await refuses(ready, ["add", "badge", "-y"], address)).toContain("not JSON")
    })
  })
})
