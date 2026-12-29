import path from "node:path"
import { describe, expect, it } from "vitest"

import type { Config } from "../src/get-config.ts"
import {
  getFilesUsedByUi,
  getPlacement,
  importFromUiPackage,
  isOwnUtils,
} from "../src/shared-files.ts"

const file = (name: string, type: string, content = "export {}\n") => ({
  path: `registry/nova/${name}`,
  type: type as "registry:ui",
  content,
})

const props = file("lib/props.ts", "registry:lib")
const slot = file(
  "lib/slot.tsx",
  "registry:lib",
  'import type { Props } from "@/registry/nova/lib/props"\n'
)
const dates = file("lib/dates.ts", "registry:lib")
const mobile = file("hooks/use-mobile.ts", "registry:hook")
const button = file(
  "ui/button.tsx",
  "registry:ui",
  'import { Slot } from "@/registry/nova/lib/slot"\nimport { mobile } from "@/hooks/use-mobile"\n'
)
const form = file(
  "blocks/login/components/form.tsx",
  "registry:component",
  'import type { Props } from "@/registry/nova/lib/props"\nimport { days } from "@/registry/nova/lib/dates"\nimport { cn } from "@/lib/utils"\nimport { mobile } from "@/registry/nova/hooks/use-mobile"\n'
)
const files = [props, slot, dates, mobile, form, button]

describe("getFilesUsedByUi", () => {
  it("should follow imports from ui files, and leave what only a block uses", () => {
    expect([...getFilesUsedByUi(files)]).toEqual([slot, mobile, props])
  })

  it("should leave a file that has a target of its own", () => {
    const placed = { ...slot, target: "@lib/slot.tsx" }
    expect([...getFilesUsedByUi([placed, button])]).toEqual([])
  })
})

describe("getPlacement", () => {
  it("should give a requested path to the component, not to its library", () => {
    const place = getPlacement([props, slot, button], "custom/my-button.tsx")
    expect(place(props).path).toBeUndefined()
    expect(place(button)).toEqual({ path: "custom/my-button.tsx", fileIndex: 0 })
  })
})

describe("importFromUiPackage", () => {
  const config = {
    aliases: { utils: "@workspace/ui/lib/utils", lib: "@/lib" },
  } as Config

  it("should import shared files from the package of the components", async () => {
    const result = await importFromUiPackage(form, getFilesUsedByUi(files), config)
    expect(result.content).toBe(
      'import type { Props } from "@workspace/ui/lib/props"\nimport { days } from "@/registry/nova/lib/dates"\nimport { cn } from "@/lib/utils"\nimport { mobile } from "@workspace/ui/hooks/use-mobile"\n'
    )
  })

  it("should change nothing when the utils alias has another name", async () => {
    const other = { aliases: { utils: "@workspace/ui/cn", lib: "@/lib" } } as Config
    expect(await importFromUiPackage(form, getFilesUsedByUi(files), other)).toBe(form)
  })
})

describe("isOwnUtils", () => {
  const config = {
    resolvedPaths: { utils: path.resolve("site/src/lib/utils") },
  } as Config
  const utils = path.resolve("site/src/lib/utils.ts")

  it.each([
    "export function cn() {}",
    "export const cn = join",
    'export { cn } from "cn"',
    "export { join, cn }",
  ])("should keep %s", (content) => {
    expect(isOwnUtils(utils, content, config)).toBe(true)
  })

  it("should not keep a file without cn, or another file", () => {
    expect(isOwnUtils(utils, "export const join = 1", config)).toBe(false)
    expect(
      isOwnUtils(path.resolve("site/src/lib/other.ts"), "export const cn = 1", config)
    ).toBe(false)
  })
})
