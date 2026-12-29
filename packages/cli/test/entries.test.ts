import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { describe, expect, it } from "vitest"

const root = fileURLToPath(new URL("../", import.meta.url))
const { exports } = JSON.parse(
  fs.readFileSync(path.join(root, "package.json"), "utf8")
) as { exports: Record<string, string | { types: string; default: string }> }

const PUBLIC = {
  registry: [
    "addRegistryItems",
    "getRegistries",
    "getRegistriesConfig",
    "getRegistry",
    "getRegistryItems",
    "loadRegistry",
    "loadRegistryItem",
    "RegistryError",
    "RegistryNotFoundError",
    "resolveRegistryItems",
    "searchRegistries",
  ],
  schema: [
    "registryItemSchema",
    "registrySchema",
    "registryItemTypeSchema",
    "registryItemFileSchema",
    "rawConfigSchema",
  ],
  preset: ["decodePreset", "encodePreset", "isPresetCode"],
}

describe("the entries of the package", () => {
  it.each(Object.entries(PUBLIC))("%s should export its documented API", async (name, names) => {
    const entry = await import(`../src/entries/${name}.ts`)
    expect(Object.keys(entry)).toEqual(expect.arrayContaining(names))
  })

  it("should have a source for each script that package.json names", () => {
    for (const target of Object.values(exports)) {
      if (typeof target === "string") {
        continue
      }
      const name = path.basename(target.default, ".js")
      expect(target.types).toBe(`./dist/types/entries/${name}.d.ts`)
      expect(fs.existsSync(path.join(root, `src/entries/${name}.ts`))).toBe(true)
    }
  })
})
