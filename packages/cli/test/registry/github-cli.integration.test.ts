import { chmodSync, copyFileSync, linkSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { afterEach, describe, expect, it, vi } from "vitest"

import { fetchGitHubFileViaGh, GitHubTransportError } from "../../src/registry/github-cli.ts"

const ADDRESS = { owner: "acme", repo: "ui" }
const SHA = "1111111111111111111111111111111111111111"

function createFakeGh({ stdout = "", stderr = "", exitCode = 0 }: { stdout?: string; stderr?: string; exitCode?: number }) {
  const dir = mkdtempSync(path.join(tmpdir(), "shadcn-fake-gh-"))
  if (process.platform === "win32") {
    const preload = path.join(dir, "gh.cjs")
    const output = [stdout, stderr].map((text) => JSON.stringify(text))
    writeFileSync(
      preload,
      `const { writeSync } = require("node:fs");\nwriteSync(1, ${output[0]});\nwriteSync(2, ${output[1]});\nprocess.exit(${exitCode});\n`
    )
    const binPath = path.join(dir, "gh.exe")
    try {
      linkSync(process.execPath, binPath)
    } catch {
      copyFileSync(process.execPath, binPath)
    }
    vi.stubEnv("NODE_OPTIONS", `--require "${preload.replaceAll("\\", "/")}"`)
    return dir
  }
  const binPath = path.join(dir, "gh")
  writeFileSync(binPath, `#!/bin/sh\nprintf '%s' '${stdout}'\nprintf '%s' '${stderr}' >&2\nexit ${exitCode}\n`)
  chmodSync(binPath, 0o755)
  return dir
}

describe("gh executor with a real subprocess", () => {
  const tempDirs: string[] = []

  afterEach(() => {
    vi.unstubAllEnvs()
    for (const dir of tempDirs.splice(0)) {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  it("returns fake-gh stdout as file content", async () => {
    const dir = createFakeGh({ stdout: "export function Button() {}" })
    tempDirs.push(dir)
    vi.stubEnv("PATH", dir)

    await expect(
      fetchGitHubFileViaGh(ADDRESS, SHA, "button.tsx")
    ).resolves.toBe("export function Button() {}")
  })

  it("classifies a real nonzero exit with an HTTP status from stderr", async () => {
    const secret = "ghp_secret_abcdef123456"
    const dir = createFakeGh({ stderr: `gh: ${secret} Not Found (HTTP 404)\n`, exitCode: 1 })
    tempDirs.push(dir)
    vi.stubEnv("PATH", dir)

    const error = await fetchGitHubFileViaGh(ADDRESS, SHA, "button.tsx").catch(
      (caught) => caught
    )

    expect(error).toBeInstanceOf(GitHubTransportError)
    expect(error.kind).toBe("http")
    expect(error.statusCode).toBe(404)
    const rendered = JSON.stringify({
      message: error.message,
      stack: error.stack,
      ...error,
    })
    expect(rendered).not.toContain(secret)
  })

  it("never leaks partial stdout from a failed subprocess", async () => {
    const dir = createFakeGh({ stdout: "partial private source content\n", stderr: "gh: boom\n", exitCode: 1 })
    tempDirs.push(dir)
    vi.stubEnv("PATH", dir)

    const error = await fetchGitHubFileViaGh(ADDRESS, SHA, "button.tsx").catch(
      (caught) => caught
    )

    expect(error).toBeInstanceOf(GitHubTransportError)
    expect(
      JSON.stringify({ message: error.message, stack: error.stack, ...error })
    ).not.toContain("partial private source")
  })

  it("classifies a missing gh binary from a real spawn failure", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "shadcn-empty-path-"))
    tempDirs.push(dir)
    vi.stubEnv("PATH", dir)

    await expect(
      fetchGitHubFileViaGh(ADDRESS, SHA, "button.tsx")
    ).rejects.toMatchObject({ kind: "enoent" })
  })
})
