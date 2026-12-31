import { describe, expect, it } from "vitest"

import { writeLooks } from "../../scripts/registry/looks.ts"

const written = (jsx: string, styles: Record<string, string>) => writeLooks(jsx, styles)

describe("writeLooks", () => {
  it("leaves out what an own class of the element always overrides", () => {
    expect(written('<i class="cn-a absolute" />', { "cn-a": "relative size-3" })).toBe('<i class="size-3 absolute" />')
    expect(written("<i class={`cn-a absolute ${place}`} />", { "cn-a": "relative size-3" })).toBe(
      "<i class={`size-3 absolute ${place}`} />"
    )
    expect(written('<i class="cn-a border-transparent" />', { "cn-a": "focus-visible:border-ring" })).toBe(
      '<i class="border-transparent" />'
    )
  })

  it("keeps what an own class overrides in one state only", () => {
    expect(written('<i class="cn-a last:mt-0" />', { "cn-a": "mt-2" })).toBe('<i class="mt-2 last:mt-0" />')
  })

  it("keeps the look of a part that an own class does not reach", () => {
    expect(written('<i class="cn-a absolute" />', { "cn-a": "after:relative [&_svg]:relative" })).toBe(
      '<i class="after:relative [&_svg]:relative absolute" />'
    )
  })

  it("looks at the own classes of the whole call, and of the constants in it", () => {
    const code = 'const base = "cn-base flex"; const a = cn(base, "cn-sub", isOpen && "p-1");'
    expect(written(code, { "cn-base": "min-w-32", "cn-sub": "min-w-24 grid p-2" })).toBe(
      'const base = "min-w-32 flex"; const a = cn(base, "min-w-24 p-2", isOpen && "p-1");'
    )
  })

  it("keeps the variant that stands before a look", () => {
    expect(written('<i class="max-md:cn-a flex" />', { "cn-a": "shadow-lg open:p-2" })).toBe(
      '<i class="max-md:shadow-lg max-md:open:p-2 flex" />'
    )
  })

  it("leaves a class for a child to the child that has it itself", () => {
    const styles = { "cn-item": "*:[span]:last:flex *:[span]:last:gap-2", "cn-mark": "flex size-4" }
    expect(written('<li class="cn-item"><b /><span class="cn-mark not-in-aria-selected:hidden" /></li>', styles)).toBe(
      '<li class="*:[span]:last:gap-2"><b /><span class="flex size-4 not-in-aria-selected:hidden" /></li>'
    )
    expect(written('<li class="cn-item">{children}</li>', styles)).toContain("*:[span]:last:flex")
  })

  it("keeps the line height of a look beside its text size", () => {
    expect(written('<i class="cn-a" />', { "cn-a": "leading-snug text-sm" })).toBe('<i class="text-sm leading-snug" />')
  })

  it("lets an own class for a width win over a look for a state", () => {
    expect(written('<i class="cn-a max-md:rounded-none" />', { "cn-a": "data-floating:rounded-lg" })).toBe(
      '<i class="data-floating:rounded-lg max-md:rounded-none data-floating:max-md:rounded-none" />'
    )
  })

  it("keeps the names that the CLI replaces itself", () => {
    expect(written('<i class="cn-rtl-flip cn-a" />', { "cn-a": "size-4" })).toBe('<i class="size-4 cn-rtl-flip" />')
  })
})
