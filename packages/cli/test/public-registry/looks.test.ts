import path from "node:path"
import { afterAll, describe, expect, it } from "vitest"

import { readLooks } from "../../scripts/registry/create.ts"
import { STYLES } from "../../src/preset/design-system.ts"
import { compareLooks, UI } from "./compare-looks.ts"

const { files, sourceOf, transform } = readLooks(UI)

const SAME_IN_SHADCN =
  "Both classes are in shadcn's component too, each for another state. Neither covers the other, so none can be left out, and a site made with shadcn's CLI shows the same."

const ACCEPTED: { places: RegExp; expected: RegExp; found: RegExp; reason: string }[] = [
  {
    places: /line-height$/,
    expected: /^cn-(?:button|toggle)$/,
    found: /^undefined$/,
    reason:
      "cn() takes text-sm away where the size sets text-[0.8rem], and its line height with it, in shadcn too. It is one line in a box of fixed height, so nothing moves.",
  },
  {
    places: /./,
    expected: /^cn-(?:carousel-(?:previous|next)|code-block-copy-button|dialog-close|sheet-close|input-group-button-size-.+|sidebar-input)$/,
    found: /^(?:aria-|dark:|disabled:|focus-visible:|hover:|has-data-\[icon=|in-data-\[slot=button-group\]:)/,
    reason: `A part that stands on Button or Input, which have a class of their own for a state. ${SAME_IN_SHADCN}`,
  },
  {
    places: /^ui\/calendar/,
    expected: /^(?:data-\[(?:range-|selected-)|group-data-\[focused=true\]\/day:)/,
    found: /^(?:aria-invalid:|dark:|focus-visible:)/,
    reason: `The button of a day stands on Button. ${SAME_IN_SHADCN}`,
  },
  {
    places: /^ui\/calendar\S* <button_(?:previous|next)> padding-/,
    expected: /^p-0$/,
    found: /^has-data-\[icon=/,
    reason: `The buttons that turn the page stand on Button, and their icon has no data-icon. ${SAME_IN_SHADCN}`,
  },
  {
    places: /border-/,
    expected: /^cn-button-variant-destructive$/,
    found: /^aria-invalid:border-destructive$/,
    reason: `A destructive button that is invalid and has the focus. ${SAME_IN_SHADCN}`,
  },
  {
    places: /^ui\/sidebar/,
    expected: /^cn-sidebar-menu-button-variant-outline$/,
    found: /^data-active:bg-sidebar-accent$/,
    reason: SAME_IN_SHADCN,
  },
  {
    places: /^ui\/menubar/,
    expected: /^cn-menubar-(?:content|sub-content|shortcut)$/,
    found: /^(?:dark:ring-foreground\/10|group-focus\/dropdown-menu-item:text-accent-foreground)$/,
    reason: `The parts of Menubar stand on those of Dropdown Menu. ${SAME_IN_SHADCN}`,
  },
  {
    places: /^ui\/combobox/,
    expected: /^cn-combobox-content$/,
    found: /^\*:data-\[slot=input-group\]:border-transparent$/,
    reason: SAME_IN_SHADCN,
  },
  {
    places: /^ui\/table/,
    expected: /^has-aria-expanded:bg-muted\/50$/,
    found: /^data-\[state=selected\]:bg-muted$/,
    reason: SAME_IN_SHADCN,
  },
  {
    places: /^ui\/field/,
    expected: /^(?:last:mt-0|nth-last-2:-mt-1)$/,
    found: /:-mt-1\.5$/,
    reason: SAME_IN_SHADCN,
  },
  {
    places: /^ui\/code-block/,
    expected: /^ms-auto$/,
    found: /:m-0$/,
    reason: `The actions lie over the code there, placed by top and end, so a margin at the start moves nothing. ${SAME_IN_SHADCN}`,
  },
  {
    places: /^ui\/toast/,
    expected: /^(?:hover:text-foreground|text-muted-foreground)$/,
    found: /^aria-expanded:/,
    reason: "Nothing sets aria-expanded on the button that closes a toast.",
  },
]

const GIVEN_BY_THE_AUTHOR = /: (?:look|extra|dayLook|containerClassName|own\.\w+|names\.\w+|classes\.\w+|classNames\??\.\w+|toast\..+)$/
const WITHOUT_A_LOOK = [
  "lib/modal: cn(...looks).match(/\\S*duration-\\S+/g)",
  'lib/placement: (side === "top" || side === "bottom" ? across : down)[align]',
  "ui/calendar.tsx: days[at]",
]

const used = new Set<number>()

describe("the looks that the registry writes out", () => {
  it.each(STYLES.map(({ name }) => name))("give what the layers of the package give: %s", async (name) => {
    const style = path.join(UI, `src/styles/style-${name}.css`)
    const { differences, open } = await compareLooks(
      files,
      { codeOf: sourceOf, style },
      { codeOf: (file) => transform(file, name), style }
    )
    const left = differences.filter(({ place, expected, found }) => {
      const index = ACCEPTED.findIndex((one) => one.places.test(place) && one.expected.test(expected) && one.found.test(found))
      used.add(index)
      return index === -1
    })
    expect(left).toEqual([])
    expect([...open].filter((place) => !GIVEN_BY_THE_AUTHOR.test(place) && !WITHOUT_A_LOOK.includes(place))).toEqual([])
  }, 60000)

  afterAll(() => {
    expect(ACCEPTED.filter((_, index) => !used.has(index)).map(({ expected }) => String(expected))).toEqual([])
  })
})
