import { spawn } from "node:child_process"
import path from "node:path"
import { beforeAll, describe, expect, it } from "vitest"

import fs from "../../../src/fs.ts"
import { CLI_PATH, createFixtureTestDirectory, npxStatoUi } from "../utils/helpers.ts"
import { TEMP_DIR } from "../utils/setup.ts"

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

async function refuses(cwd: string, args: string[]) {
  const before = await read(cwd)
  const { stdout, stderr, exitCode } = await npxStatoUi(cwd, ["init", ...args])
  const output = stdout + stderr
  expect(exitCode, output).toBe(1)
  expect(output).toContain("no terminal")
  expect(output).not.toContain("Return to submit")
  expect(await read(cwd)).toEqual(before)
  return output
}

describe("init without a terminal", () => {
  let empty: string
  let site: string

  beforeAll(async () => {
    empty = path.join(TEMP_DIR, "no-terminal-empty")
    await fs.ensureDir(empty)
    site = await createFixtureTestDirectory("vite-app")
  })

  it("names the options for a new site", async () => {
    for (const args of [[], ["--yes"], ["--preset"]]) {
      const output = await refuses(empty, args)
      expect(output).toContain("--defaults")
      expect(output).toContain("--preset")
      expect(output).toContain("nova")
      expect(output).toContain("--name")
    }
    for (const args of [["--defaults"], ["--preset", "nova"]]) {
      const output = await refuses(empty, args)
      expect(output).toContain("--name")
      expect(output).not.toContain("--preset")
    }
  })

  it("names the options for a site that is there", async () => {
    for (const args of [[], ["--yes"], ["-y", "--template", "site"]]) {
      const output = await refuses(site, args)
      expect(output).toContain("--defaults")
      expect(output).toContain("--preset")
      expect(output).not.toContain("--name")
      expect(output).not.toContain("--force")
    }
  })

  it("does not wait for an answer that cannot come", async () => {
    const code = await new Promise((done) => {
      const child = spawn(process.execPath, [CLI_PATH, "init"], { cwd: site, stdio: ["pipe", "ignore", "ignore"] })
      const timer = setTimeout(() => child.kill(), 20000)
      child.on("close", (code) => {
        clearTimeout(timer)
        done(code)
      })
    })
    expect(code).toBe(1)
  })

  it("names the options for a site that is set up", async () => {
    const { exitCode, stdout, stderr } = await npxStatoUi(site, ["init", "--defaults"])
    expect(exitCode, stdout + stderr).toBe(0)

    const all = await refuses(site, ["--yes"])
    expect(all).toContain("--force")
    expect(all).toContain("--no-reinstall")
    expect(all).toContain("--defaults")

    const force = await refuses(site, ["--defaults"])
    expect(force).toContain("--force")
    expect(force).not.toContain("--no-reinstall")

    const again = await npxStatoUi(site, ["init", "--preset", "luma", "--force", "--no-reinstall"])
    expect(again.exitCode, again.stdout + again.stderr).toBe(0)
  })
})
