import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { afterEach, beforeEach, describe, expect, it } from "vitest"

import { NEEDED_STATOSPHERE } from "../src/registry/constants.ts"
import { findOldStatosphere, isTooOld } from "../src/statosphere-version.ts"

let site: string

const write = (file: string, content: object) => {
  const target = path.join(site, file)
  mkdirSync(path.dirname(target), { recursive: true })
  writeFileSync(target, JSON.stringify(content))
}

beforeEach(() => {
  site = mkdtempSync(path.join(tmpdir(), "stato-version-"))
})

afterEach(() => rmSync(site, { recursive: true, force: true }))

describe("the version of StatoSphere", () => {
  it("is the one that the components ask for", () => {
    const ui = JSON.parse(
      readFileSync(path.join(import.meta.dirname, "../../ui/package.json"), "utf8")
    )
    expect(ui.peerDependencies.statosphere).toBe(`>=${NEEDED_STATOSPHERE}`)
  })

  it.each(["^0.8.4", "~0.8.4", "0.8.4", "0.8", "^0.8.0-beta.1", "v0.8.1"])(
    "is too old for %s",
    (range) => expect(isTooOld(range, "0.9.0")).toBe(true)
  )

  it.each([
    "^0.9.0",
    "0.9.0",
    "0.9.x",
    "^0.10.0",
    "^1.0.0",
    "0",
    "*",
    "latest",
    ">=0.8.0",
    "^0.8.0 || ^0.9.0",
    "0.8.0 - 1.0.0",
    "workspace:*",
    "file:../statosphere",
  ])("is not too old for %s", (range) =>
    expect(isTooOld(range, "0.9.0")).toBe(false)
  )

  it("compares the last number of an exact version only", () => {
    expect(isTooOld("0.9.1", "0.9.2")).toBe(true)
    expect(isTooOld("^0.9.1", "0.9.2")).toBe(false)
  })

  it("is told as installed, with the command of the package manager", async () => {
    write("package.json", { dependencies: { statosphere: "^0.8.4" } })
    expect(await findOldStatosphere(site)).toEqual({
      version: "^0.8.4",
      command: `npm install "statosphere@^${NEEDED_STATOSPHERE}"`,
    })
    write("node_modules/statosphere/package.json", { version: "0.8.6" })
    writeFileSync(path.join(site, "pnpm-lock.yaml"), "")
    expect(await findOldStatosphere(site)).toEqual({
      version: "0.8.6",
      command: `pnpm add "statosphere@^${NEEDED_STATOSPHERE}"`,
    })
  })

  it("stays among the development dependencies", async () => {
    write("package.json", { devDependencies: { statosphere: "^0.8.4" } })
    expect((await findOldStatosphere(site))?.command).toBe(
      `npm install -D "statosphere@^${NEEDED_STATOSPHERE}"`
    )
  })

  it.each([
    ["yarn.lock", "yarn add -D", ""],
    ["bun.lock", "bun add -D", ""],
    ["deno.lock", "deno add -D", "npm:"],
  ])("is raised by a range, which finds a version of today too (%s)", async (lock, command, from) => {
    write("package.json", { devDependencies: { statosphere: "^0.8.4" } })
    writeFileSync(path.join(site, lock), "")
    expect((await findOldStatosphere(site))?.command).toBe(
      `${command} "${from}statosphere@^${NEEDED_STATOSPHERE}"`
    )
    writeFileSync(path.join(site, "pnpm-lock.yaml"), "")
    expect((await findOldStatosphere(site))?.command).toBe(
      `pnpm add -D "statosphere@^${NEEDED_STATOSPHERE}"`
    )
  })

  it("is not asked of a project without StatoSphere", async () => {
    write("package.json", { dependencies: { next: "15" } })
    expect(await findOldStatosphere(site)).toBeNull()
  })
})
