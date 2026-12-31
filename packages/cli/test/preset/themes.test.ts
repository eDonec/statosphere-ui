import { describe, expect, it } from "vitest"

import { FONT_DEFINITIONS as definitions } from "../../../ui/src/themes/font-definitions.ts"
import { STYLES } from "../../../ui/src/themes/styles.ts"
import { THEMES as themes } from "../../../ui/src/themes/themes.ts"
import { FONT_DEFINITIONS, fonts } from "../../src/preset/fonts.ts"
import { PRESET_STYLES } from "../../src/preset/preset.ts"
import { THEMES } from "../../src/preset/themes.ts"

const { fonts: items } = await import(
  new URL("../../../ui/src/themes/fonts.ts", import.meta.url).href
)

describe("the themes of the CLI are the ones of packages/ui", () => {
  it("themes", () => {
    expect(THEMES).toEqual(themes)
  })

  it("a theme with a destructive color has the color that stands on it", () => {
    for (const { cssVars } of THEMES) {
      for (const values of [cssVars?.light, cssVars?.dark]) {
        expect("destructive-foreground" in (values ?? {})).toBe("destructive" in (values ?? {}))
      }
    }
  })

  it("fonts", () => {
    expect(FONT_DEFINITIONS).toEqual(definitions)
    expect(fonts).toEqual(items)
  })

  it("styles", () => {
    expect([...PRESET_STYLES].sort()).toEqual(STYLES.map(({ name }) => name).sort())
  })
})
