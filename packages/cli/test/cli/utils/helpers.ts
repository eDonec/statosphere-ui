import { spawn } from "node:child_process"
import { randomUUID } from "node:crypto"
import path from "node:path"
import fs from "../../../src/fs.ts"

import { TEMP_DIR } from "./setup.ts"

const FIXTURES_DIR = path.join(import.meta.dirname, "../fixtures")
export const CLI_PATH = path.join(import.meta.dirname, "../../../dist/cli.js")
const TEMPLATES_DIR = path.join(import.meta.dirname, "../../../templates")

function execute(
  args: string[],
  { cwd, env, input, timeout }: { cwd: string; env: NodeJS.ProcessEnv; input?: string; timeout: number }
) {
  return new Promise<{ stdout: string; stderr: string; exitCode?: number; timedOut: boolean }>((resolve) => {
    const child = spawn(process.execPath, args, { cwd, env })
    let stdout = ""
    let stderr = ""
    let timedOut = false
    const timer = setTimeout(() => {
      timedOut = true
      child.kill("SIGKILL")
    }, timeout)
    child.stdout.on("data", (data) => (stdout += data))
    child.stderr.on("data", (data) => (stderr += data))
    child.stdin.on("error", () => {})
    child.stdin.end(input)
    child.on("close", (code) => {
      clearTimeout(timer)
      resolve({ stdout: stdout.trimEnd(), stderr: stderr.trimEnd(), exitCode: code ?? undefined, timedOut })
    })
  })
}

export function getRegistryUrl() {
  return process.env.REGISTRY_URL || "http://localhost:4000/r"
}

export async function createFixtureTestDirectory(fixtureName: string) {
  const fixturePath = path.join(FIXTURES_DIR, fixtureName)

  const uniqueId = `${process.pid}-${randomUUID().substring(0, 8)}`
  let testDir = path.join(TEMP_DIR, `test-${uniqueId}-${fixtureName}`)

  await fs.ensureDir(testDir)
  await fs.copy(fixturePath, testDir)

  return testDir
}

export async function runCommand(
  cwd: string,
  args: string[],
  options?: {
    env?: Record<string, string>
    input?: string
    timeout?: number
  }
) {
  const timeout = options?.timeout ?? 60000

  try {
    const result = await execute([CLI_PATH, ...args], {
      cwd,
      env: {
        ...process.env,
        FORCE_COLOR: "0",
        CI: "true",
        ...options?.env,
      },
      input: options?.input,
      timeout,
    })

    if (result.timedOut) {
      return {
        stdout: result.stdout || "",
        stderr: [`Command timed out after ${timeout}ms.`, result.stderr]
          .filter(Boolean)
          .join("\n"),
        exitCode: 1,
      }
    }

    return {
      stdout: result.stdout || "",
      stderr: result.stderr || "",
      exitCode: result.exitCode ?? 1,
    }
  } catch (error: any) {
    return {
      stdout: error.stdout || "",
      stderr: error.stderr || error.message || "",
      exitCode: error.exitCode ?? 1,
    }
  }
}

export async function npxStatoUi(
  cwd: string,
  args: string[],
  {
    debug = false,
    input,
    timeout,
  }: {
    debug?: boolean
    input?: string
    timeout?: number
  } = {}
) {
  const result = await runCommand(cwd, args, {
    env: {
      REGISTRY_URL: getRegistryUrl(),
      STATO_UI_TEMPLATE_DIR: TEMPLATES_DIR,
    },
    input,
    timeout,
  })

  if (debug) {
    console.log(result)
  }

  return result
}

export function cssHasProperties(
  cssContent: string,
  checks: Array<{
    selector: string
    properties: Record<string, string>
  }>
) {
  return checks.every(({ selector, properties }) => {
    const escapedSelector = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    const regex = new RegExp(`${escapedSelector}\\s*{([^}]+)}`, "s")
    const match = cssContent.match(regex)
    const block = match ? match[1] : ""

    return Object.entries(properties).every(([property, value]) =>
      block.includes(`${property}: ${value};`)
    )
  })
}
