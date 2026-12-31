import path from "node:path"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { STYLES } from "../../../ui/src/themes/styles.ts"
import { buildRegistry } from "../../scripts/registry/build.ts"
import fs from "../../src/fs.ts"
import { registryItemSchema, registrySchema } from "../../src/schema/schema.ts"
import { transformMenu } from "../../src/transformers/transform-menu.ts"
import { withTempDir } from "../test-helpers/index.ts"

const UI = path.resolve(import.meta.dirname, "../../../ui")
const BLOCKS = path.resolve(import.meta.dirname, "../cli/fixtures/components/blocks")
const CHARTS = path.resolve(import.meta.dirname, "../../../../apps/www/src/charts")

async function build(files: Record<string, string>) {
  return withTempDir(async (folder) => {
    const components = path.join(folder, "ui")
    for (const part of ["src/styles", "src/icons", "src/themes", "package.json"]) {
      await fs.copy(path.join(UI, part), path.join(components, part))
    }
    for (const [file, content] of Object.entries({
      "lib/cn.ts": 'import { cn as merge } from "cn";\nexport const cn = merge;\n',
      ...files,
    })) {
      await fs.ensureDir(path.dirname(path.join(components, "src", file)))
      await fs.writeFile(path.join(components, "src", file), content)
    }
    const output = path.join(folder, "r")
    await buildRegistry({ components, output, styles: ["nova"] })
    const { items } = await fs.readJson(path.join(output, "styles/nova/registry.json"))
    return {
      names: items.map((item: { name: string }) => item.name),
      button: registryItemSchema.parse(
        await fs.readJson(path.join(output, "styles/nova/button.json"))
      ),
    }
  })
}

describe("the public registry of packages/ui", () => {
  let output: string

  beforeAll(async () => {
    const temporary = path.join(import.meta.dirname, "../../../../.tmp")
    await fs.ensureDir(temporary)
    output = await fs.mkdtemp(path.join(temporary, "registry-"))
    await buildRegistry({ components: UI, blocks: BLOCKS, charts: CHARTS, output })
  }, 120000)

  afterAll(async () => {
    await fs.remove(output)
  })

  it("has every style, each with every component", async () => {
    const components = (await fs.readdir(path.join(UI, "src/ui"))).map((file) =>
      path.basename(file, ".tsx")
    )
    for (const { name } of STYLES) {
      const registry = registrySchema.parse(
        await fs.readJson(path.join(output, `styles/${name}/registry.json`))
      )
      expect(
        registry.items!.filter(({ type }) => type === "registry:ui").map((item) => item.name).sort()
      ).toEqual(components.sort())
      for (const item of registry.items!) {
        registryItemSchema.parse(
          await fs.readJson(path.join(output, `styles/${name}/${item.name}.json`))
        )
      }
    }
  }, 60000)

  it("leaves no style name and no import that a project does not have", async () => {
    for (const { name } of STYLES) {
      for (const file of await fs.readdir(path.join(output, `styles/${name}`))) {
        const text = await fs.readFile(path.join(output, `styles/${name}`, file), "utf8")
        expect(
          text.match(/\bcn-(?!check-|menu-target|menu-translucent|logical-sides|rtl-flip|font-heading)[a-z-]+/g),
          `${name}/${file}`
        ).toBeNull()
        expect(text, `${name}/${file}`).not.toMatch(/from \\"\.\.?\//)
      }
    }
  }, 60000)

  it("gives every popup of a menu the colour that a project chose, as plain classes", async () => {
    const popups = { "dropdown-menu": 2, "context-menu": 2, select: 1, combobox: 1 }
    for (const { name } of STYLES) {
      for (const [item, count] of Object.entries(popups)) {
        const { files } = await fs.readJson(path.join(output, `styles/${name}/${item}.json`))
        const { content } = files.find((file: { path: string }) => file.path.endsWith(`ui/${item}.tsx`))
        expect(content).not.toMatch(/MenuColor|colored\(/)
        for (const menuColor of ["default", "inverted", "default-translucent", "inverted-translucent"] as const) {
          const written = await transformMenu(content, { config: { menuColor } } as Parameters<typeof transformMenu>[1])
          const times = (pattern: RegExp) => written.match(pattern)?.length ?? 0
          expect({
            markers: times(/cn-menu-/g),
            dark: times(/"(?:[^"]* )?dark(?: [^"]*)?"/g),
            translucent: times(/before:backdrop-blur-2xl/g),
          }, `${name}/${item} ${menuColor}`).toEqual({
            markers: 0,
            dark: menuColor.startsWith("inverted") ? count : 0,
            translucent: menuColor.endsWith("translucent") ? count : 0,
          })
        }
      }
    }
  }, 60000)

  it("lists only dependencies that exist", async () => {
    const { items } = await fs.readJson(path.join(output, "styles/nova/registry.json"))
    const names = items.map((item: { name: string }) => item.name)
    for (const item of items) {
      for (const dependency of item.registryDependencies ?? []) {
        expect(names, `${item.name} needs ${dependency}`).toContain(dependency)
      }
    }
  })

  it("gives chart all of its parts, each with a place in the folder of the components", async () => {
    const read = async (folder: string, target: string) =>
      (await fs.readdir(path.join(UI, "src", folder))).map((file) => `${target}/${file}`)
    const parts = [...(await read("charts", "@ui/charts")), ...(await read("lib/chart", "@lib/chart"))]
    const { version } = await fs.readJson(path.resolve(UI, "../cli/package.json"))
    for (const { name } of STYLES) {
      const chart = registryItemSchema.parse(
        await fs.readJson(path.join(output, `styles/${name}/chart.json`))
      )
      expect(chart.type).toBe("registry:ui")
      expect(chart.files![0].path).toBe(`registry/${name}/ui/chart.tsx`)
      expect(chart.files!.slice(1).map(({ target }) => target).sort()).toEqual(parts.sort())
      expect(chart.dependencies).toBeUndefined()
      expect(chart.devDependencies).toEqual([`@statosphere/ui-cli@^${version}`])
      const { files: tooltip } = await fs.readJson(path.join(output, `styles/${name}/tooltip.json`))
      expect(tooltip.map((file: { path: string }) => file.path)).toEqual([`registry/${name}/ui/tooltip.tsx`])
      const { type } = await fs.readJson(path.join(output, `styles/${name}/index.json`))
      expect(type).toBe("registry:style")
    }
  })

  it("has every chart of the gallery in every style, with what it needs", async () => {
    const charts = (await fs.readdir(CHARTS)).map((file) => path.basename(file, ".tsx"))
    expect(charts.length).toBeGreaterThan(0)
    for (const { name } of STYLES) {
      const { items } = await fs.readJson(path.join(output, `styles/${name}/registry.json`))
      const listed = items.filter((item: { categories?: string[] }) => item.categories?.includes("charts"))
      expect(listed.map((item: { name: string }) => item.name).sort()).toEqual(charts.sort())
      for (const chart of charts) {
        const item = registryItemSchema.parse(
          await fs.readJson(path.join(output, `styles/${name}/${chart}.json`))
        )
        expect(item.type).toBe("registry:block")
        expect(item.description, chart).toBeTruthy()
        expect(item.categories).toEqual(["charts", `charts-${chart.split("-")[1]}`])
        expect(item.registryDependencies).toEqual(expect.arrayContaining(["card", "chart"]))
        expect(item.files!.map((file) => [file.path, file.type])).toEqual([
          [`registry/${name}/charts/${chart}.tsx`, "registry:block"],
        ])
      }
    }
  }, 60000)

  it("gives a block its page and its files", async () => {
    const block = registryItemSchema.parse(
      await fs.readJson(path.join(output, "styles/nova/login-01.json"))
    )
    expect(block.type).toBe("registry:block")
    expect(block.categories).toEqual(["authentication", "login"])
    expect(block.files!.map(({ target, type }) => ({ target, type }))).toEqual([
      { target: undefined, type: "registry:component" },
      { target: "app/login/page.tsx", type: "registry:page" },
    ])
    expect(block.registryDependencies).toEqual(
      expect.arrayContaining(["button", "card", "field", "input"])
    )
  })
})

describe("items of the public registry", () => {
  const button = 'import { cn } from "../lib/cn";\nexport const Button = () => <button class={cn("cn-button")} />;\n'

  it("writes the classes of the style", async () => {
    const { button: item } = await build({ "ui/button.tsx": button })
    expect(item.files![0].content).toContain('import { cn } from "@/registry/nova/lib/utils"')
    expect(item.files![0].content).toMatch(/class=\{cn\("[^"]*rounded-/)
  })

  it("puts a lib that one item uses in that item, and gives a shared one its own", async () => {
    const lib = "export const a = 1;\n"
    const { button: item, names } = await build({
      "lib/one.ts": lib,
      "lib/two.ts": lib,
      "ui/button.tsx": `import { a } from "../lib/one";\nimport { a as b } from "../lib/two";\n${button}export const c = a + b;\n`,
      "ui/card.tsx": 'import { a } from "../lib/two";\nexport const Card = () => <div>{a}</div>;\n',
    })
    expect(item.files!.map((file) => file.path)).toEqual([
      "registry/nova/ui/button.tsx",
      "registry/nova/lib/one.ts",
    ])
    expect(item.registryDependencies).toEqual(["two", "utils"])
    expect(names).toContain("two")
    expect(names).not.toContain("one")
  })

  it("keeps a behaviour and a lib of one name apart", async () => {
    const { button: item } = await build({
      "behaviours/open.ts": "export const start = 1;\n",
      "lib/open.tsx": "export const Open = () => <i />;\n",
      "ui/button.tsx": `import { start } from "../behaviours/open";\nimport { Open } from "../lib/open";\n${button}export const own = [start, Open];\n`,
    })
    const [{ content }, ...others] = item.files!
    expect(content).toContain('import { start } from "@/registry/nova/lib/open-behaviour"')
    expect(content).toContain('import { Open } from "@/registry/nova/lib/open"')
    expect(others.map((file) => file.path).sort()).toEqual([
      "registry/nova/lib/open-behaviour.ts",
      "registry/nova/lib/open.tsx",
    ])
  })

  it("takes an Icon for the placeholder only where it is imported", async () => {
    const { button: item } = await build({
      "ui/button.tsx": `${button}export const Own = ({ Icon }: { Icon: () => JSX.Element }) => <Icon />;\n`,
    })
    expect(item.files![0].content).toContain("=> <Icon />")
    expect(item.files![0].content).not.toContain("IconPlaceholder")
  })

  it("refuses two items of one name", async () => {
    await expect(
      build({ "hooks/button.ts": "export const a = 1;\n", "ui/button.tsx": button })
    ).rejects.toThrow('the item "button" is already made from')
  })

  it("refuses an import that it cannot publish", async () => {
    await expect(
      build({ "ui/button.tsx": 'import a from "../other/a";\nexport const Button = () => <i>{a}</i>;\n' })
    ).rejects.toThrow("is not a file the registry can give")
  })
})
