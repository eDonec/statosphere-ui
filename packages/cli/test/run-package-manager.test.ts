import { afterEach, describe, expect, it, vi } from "vitest"
import { execa } from "../src/run.ts"
import { ignoredBuildsNotice, readIgnoredBuilds, runPackageManager } from "../src/run-package-manager.ts"
import { installDependencies, updateDependencies } from "../src/updaters/update-dependencies.ts"
import type { Config } from "../src/get-config.ts"
import { getFixturesDir } from "./test-helpers/index.ts"

vi.mock("../src/run.ts")

const PNPM_11 =
  'dependencies:\n+ cn 0.5.2\n\n[ERR_PNPM_IGNORED_BUILDS] Ignored build scripts: esbuild@0.28.2, @parcel/watcher@2.5.1\n\nRun "pnpm approve-builds" to pick which dependencies should be allowed to run scripts.\n'
const PNPM_12 =
  'Error: ERR_PNPM_IGNORED_BUILDS\n\n  × adding a new package\n  ╰─▶ Ignored build scripts: esbuild@0.28.2, @parcel/watcher@2.5.1\n  help: Run "pnpm approve-builds" to pick which dependencies should be allowed to run scripts.\n'

const failure = (output: { stdout?: string; stderr?: string }) =>
  Object.assign(new Error("Command failed with exit code 1"), { stdout: "", stderr: "", exitCode: 1, ...output })

describe("build scripts that pnpm did not run", () => {
  afterEach(() => {
    vi.mocked(execa).mockReset()
    vi.restoreAllMocks()
  })

  it.each([
    ["11", PNPM_11],
    ["12", PNPM_12],
    ["12 in colour", PNPM_12.replace("Ignored", "\x1b[31mIgnored\x1b[39m")],
  ])("reads the packages that pnpm %s names", (_, output) => {
    expect(readIgnoredBuilds(output)).toEqual(["esbuild", "@parcel/watcher"])
  })

  it("reads nothing from another error", () => {
    expect(readIgnoredBuilds("ERR_PNPM_FETCH_404  GET https://registry.npmjs.org/x: Not Found")).toBeNull()
  })

  it("names the packages and the command that decides", () => {
    const notice = ignoredBuildsNotice(["esbuild"])
    expect(notice).toContain("pnpm did not run the build scripts of esbuild")
    expect(notice).toContain("pnpm approve-builds")
  })

  it.each([
    ["stdout", { stdout: PNPM_11 }],
    ["stderr", { stderr: PNPM_12 }],
  ])("goes on to the dev dependencies when pnpm says so on %s", async (_, output) => {
    vi.spyOn(process, "once").mockReturnValue(process)
    vi.mocked(execa).mockRejectedValue(failure(output))
    const cwd = getFixturesDir("project-pnpm")
    await updateDependencies(["cn"], ["tw-animate-css"], { resolvedPaths: { cwd } } as Config, { silent: true })
    expect(vi.mocked(execa).mock.calls.map(([, args]) => args)).toEqual([
      ["add", "--", "cn"],
      ["add", "-D", "--", "tw-animate-css"],
    ])
  })

  it("still stops at every other error of pnpm", async () => {
    vi.mocked(execa).mockRejectedValue(failure({ stderr: "Error: ERR_PNPM_FETCH_404" }))
    await expect(installDependencies(getFixturesDir("project-pnpm"), ["cn"])).rejects.toThrow("exit code 1")
  })

  it("still stops when another package manager fails", async () => {
    vi.mocked(execa).mockRejectedValue(failure({ stderr: PNPM_12 }))
    await expect(runPackageManager("npm", ["install"])).rejects.toThrow("exit code 1")
  })
})
