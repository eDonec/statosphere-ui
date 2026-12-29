import path from "node:path"
import { describe, expect, it } from "vitest"

import { execa } from "../src/run.ts"
import { withTempDir } from "./test-helpers/index.ts"
import fs from "../src/fs.ts"

describe.runIf(process.platform === "win32")("a command of Windows, which goes through its shell", () => {
  it("gets each argument as it is", async () => {
    await withTempDir(async (cwd) => {
      await fs.writeFile(path.join(cwd, "echo.cjs"), "console.log(JSON.stringify(process.argv.slice(2)))")
      const args = ["a b", "react@>=18 <20", "x&echo y", "^1.2.3", "@scope/name"]
      const { stdout } = await execa("node", ["echo.cjs", ...args], { cwd })
      expect(JSON.parse(stdout)).toEqual(args)
    })
  })

  it.each(['a"&echo b&"', "%PATH%", "a\r\necho b"])("refuses %j, which the shell would read", async (argument) => {
    await expect(execa("node", ["-v", argument])).rejects.toThrow("cannot take")
  })
})
