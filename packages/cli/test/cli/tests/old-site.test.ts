import path from "node:path"
import { beforeAll, describe, expect, it } from "vitest"

import fs from "../../../src/fs.ts"
import { createFixtureTestDirectory, npxStatoUi } from "../utils/helpers.ts"

describe("a site with an older StatoSphere", () => {
  let site: string
  const manifest = () => path.join(site, "package.json")
  const lower = async () => {
    const packageJson = await fs.readJson(manifest())
    packageJson.dependencies.statosphere = "^0.8.4"
    await fs.writeJson(manifest(), packageJson)
  }

  const refuses = async (args: string[]) => {
    const before = await fs.readFile(manifest(), "utf8")
    const { stdout, stderr, exitCode } = await npxStatoUi(site, args)
    const output = stdout + stderr
    expect(exitCode).toBe(1)
    expect(output).toContain("has StatoSphere ^0.8.4")
    expect(output).toContain("needs 0.12.0 or later")
    expect(output).toContain('npm install "statosphere@^0.12.0"')
    expect(output).not.toContain("Something went wrong")
    expect(await fs.readFile(manifest(), "utf8")).toBe(before)
  }

  beforeAll(async () => {
    site = await createFixtureTestDirectory("vite-app")
    await lower()
  })

  it("is told so by init, which writes nothing", async () => {
    await refuses(["init", "--defaults"])
    expect(await fs.pathExists(path.join(site, "components.json"))).toBe(false)
  })

  it("is told so by add and apply, which change nothing", async () => {
    const packageJson = await fs.readJson(manifest())
    packageJson.dependencies.statosphere = "^0.12.0"
    await fs.writeJson(manifest(), packageJson)
    expect((await npxStatoUi(site, ["init", "--defaults"])).exitCode).toBe(0)
    await lower()
    const config = path.join(site, "components.json")
    const before = await fs.readFile(config, "utf8")
    await refuses(["add", "badge", "-y"])
    await refuses(["apply", "luma", "-y"])
    expect(await fs.readFile(config, "utf8")).toBe(before)
    expect((await fs.readdir(site)).some((name) => name.includes(".bak"))).toBe(false)
  })
})
