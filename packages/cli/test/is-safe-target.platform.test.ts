import path from "node:path"
import { describe, expect, it } from "vitest"

import { isSafeTarget } from "../src/is-safe-target.ts"

const cwd = path.resolve("project")

describe("isSafeTarget in a folder of this machine", () => {
  it.each([
    "src/components/ui/button.tsx",
    "~/button.tsx",
    path.join(cwd, "button.tsx"),
    path.join(cwd, "button.tsx").replaceAll("\\", "/"),
  ])("accepts %s", (target) => {
    expect(isSafeTarget(target, cwd)).toBe(true)
  })

  it.each([
    cwd,
    `${cwd}-other/button.tsx`,
    `${cwd}-other\\button.tsx`,
    path.dirname(cwd),
  ])("refuses %s", (target) => {
    expect(isSafeTarget(target, cwd)).toBe(false)
  })
})
