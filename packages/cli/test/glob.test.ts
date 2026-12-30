import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"

const read = vi.hoisted(() => [] as string[])

vi.mock("node:fs", async (original) => {
  const actual = await original<typeof import("node:fs")>()
  const readdirSync = (folder: string, options: object) => {
    read.push(folder)
    return actual.readdirSync(folder, options as { withFileTypes: true })
  }
  return { ...actual, readdirSync }
})

import glob from "../src/glob.ts"

let root: string

const files = [
  "bench/package.json",
  "bench/src/deep/run.ts",
  "packages/ui/package.json",
  "packages/ui/src/ui/button.tsx",
  "packages/ui/src/ui/styles/button.css",
  "packages/cli/package.json",
  "packages/cli/test/fixtures/app/package.json",
  "apps/www/package.json",
  "apps/www/src/main.css",
  "package.json",
]

beforeAll(() => {
  root = mkdtempSync(path.join(tmpdir(), "stato-glob-"))
  for (const file of files) {
    mkdirSync(path.join(root, path.dirname(file)), { recursive: true })
    writeFileSync(path.join(root, file), "")
  }
})

afterAll(() => rmSync(root, { recursive: true, force: true }))

beforeEach(() => {
  read.length = 0
})

const folders = () =>
  read
    .map((folder) => path.relative(root, folder).replaceAll("\\", "/"))
    .sort()

describe("glob", () => {
  it.each([
    [["packages/*/package.json", "bench/package.json"], ["bench/package.json", "packages/cli/package.json", "packages/ui/package.json"]],
    ["**/package.json", files.filter((file) => file.endsWith("package.json"))],
    ["packages/**/*.css", ["packages/ui/src/ui/styles/button.css"]],
    ["packages/ui/**", files.filter((file) => file.startsWith("packages/ui/"))],
    ["{apps,packages}/*/src/**/*.{css,tsx}", ["apps/www/src/main.css", "packages/ui/src/ui/button.tsx", "packages/ui/src/ui/styles/button.css"]],
    ["./package.json", ["package.json"]],
    ["packages/*/src/ui/*.tsx", ["packages/ui/src/ui/button.tsx"]],
  ])("finds the files of %j", async (patterns, expected) => {
    expect((await glob(patterns, { cwd: root })).sort()).toEqual([...expected].sort())
  })

  it("finds folders", async () => {
    expect(await glob("packages/*", { cwd: root, onlyDirectories: true })).toEqual(["packages/cli", "packages/ui"])
  })

  it("reads no folder that the patterns cannot reach", async () => {
    await glob(["packages/*/package.json", "apps/*/package.json", "bench/package.json"], { cwd: root })
    expect(folders()).toEqual(["", "apps", "apps/www", "bench", "packages", "packages/cli", "packages/ui"])
  })

  it("reads the folder itself alone for a name without a folder", async () => {
    await glob("tsconfig.*", { cwd: root })
    expect(folders()).toEqual([""])
  })

  it("reads below a pattern that takes any depth", async () => {
    await glob("packages/ui/**/*.css", { cwd: root })
    expect(folders()).toEqual(["", "packages", "packages/ui", "packages/ui/src", "packages/ui/src/ui", "packages/ui/src/ui/styles"])
  })
})
