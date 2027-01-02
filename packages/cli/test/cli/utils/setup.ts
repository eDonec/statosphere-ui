import path from "node:path"
import { buildRegistry } from "../../../scripts/registry/build.ts"
import fs from "../../../src/fs.ts"
import { serveNpm, serveRegistry } from "./servers.ts"

const CLI_DIR = path.resolve(import.meta.dirname, "../../..")
const ROOT_DIR = path.resolve(CLI_DIR, "../..")
const FIXTURES_DIR = path.join(CLI_DIR, "test/cli/fixtures/components")

export const WORK_DIR = process.env.CLI_TESTS ?? path.join(ROOT_DIR, ".tmp/cli-tests")
export const TEMP_DIR = path.join(WORK_DIR, "projects")

async function addMissing(from: string, to: string) {
  for (const entry of await fs.readdir(from)) {
    if (!(await fs.pathExists(path.join(to, entry)))) {
      await fs.copy(path.join(from, entry), path.join(to, entry))
    }
  }
}

export default async function setup() {
  await fs.remove(WORK_DIR)
  await fs.ensureDir(TEMP_DIR)

  const components = path.join(WORK_DIR, "components")
  const blocks = path.join(WORK_DIR, "blocks")
  const output = path.join(WORK_DIR, "r")
  await fs.copy(path.join(ROOT_DIR, "packages/ui/src"), path.join(components, "src"))
  await addMissing(path.join(FIXTURES_DIR, "ui"), path.join(components, "src/ui"))
  await fs.copy(
    path.join(FIXTURES_DIR, "ui/alert-dialog.tsx"),
    path.join(components, "src/ui/alert-dialog.tsx")
  )
  await fs.ensureDir(blocks)
  const authored = path.join(ROOT_DIR, "apps/www/src/blocks")
  if (await fs.pathExists(authored)) {
    await fs.copy(authored, blocks)
  }
  await addMissing(path.join(FIXTURES_DIR, "blocks"), blocks)
  await buildRegistry({ components, blocks, charts: path.join(ROOT_DIR, "apps/www/src/charts"), output })

  await fs.copy(path.join(FIXTURES_DIR, "../registry"), path.join(WORK_DIR, "fixtures/registry"))
  const index = path.join(output, "registries.json")
  await fs.writeJson(index, [
    ...(await fs.readJson(index)),
    ...["magicui", "aceternity"].map((name) => ({
      name: `@${name}`,
      homepage: `https://${name}.example.com`,
      url: `https://${name}.example.com/r/{name}.json`,
      description: `The ${name} registry.`,
    })),
  ])

  const registry = await serveRegistry(output)
  const npm = await serveNpm(
    [path.join(ROOT_DIR, "packages/ui"), CLI_DIR, path.join(ROOT_DIR, "node_modules/statosphere")],
    path.join(WORK_DIR, "packages")
  )
  process.env.REGISTRY_URL = `${registry.url}/r`
  process.env.npm_config_registry = npm.url
  process.env.pnpm_config_registry = npm.url

  return async () => {
    await registry.close()
    await npm.close()
    await fs.remove(WORK_DIR)
  }
}
