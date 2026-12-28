import os from "node:os"
import path from "node:path"
import fs from "../../src/fs.ts"

export function getFixturesDir(...segments: string[]) {
  return path.resolve(__dirname, "../../../registry/test/fixtures", ...segments)
}

export async function withTempDir<T>(
  fn: (dir: string) => Promise<T>,
  prefix = "shadcn-test-"
): Promise<T> {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), prefix))
  try {
    return await fn(dir)
  } finally {
    await fs.rm(dir, { recursive: true, force: true })
  }
}
