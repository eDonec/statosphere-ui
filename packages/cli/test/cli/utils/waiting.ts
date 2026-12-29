import { readFileSync } from "node:fs"
import { it } from "vitest"

const list = JSON.parse(
  readFileSync(new URL("../../../../../docs/upstream/waiting.json", import.meta.url), "utf8")
) as Record<string, { tests: string[] }>

export function itOrWaits(name: string, ...rest: [run: () => Promise<void>, timeout: number]) {
  const isWaiting = Object.values(list).some(({ tests }) => tests.includes(name))
  const test = isWaiting ? it.fails : it
  test(name.split(" > ").at(-1)!, ...rest)
}
