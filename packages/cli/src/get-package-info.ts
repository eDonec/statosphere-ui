import path from "node:path";
import fs from "./fs.ts";
import type { PackageJson } from "./package-json.ts";

export function getPackageInfo(cwd: string = "", shouldThrow: boolean = true): PackageJson | null {
  const packageJsonPath = path.join(cwd, "package.json");

  return fs.readJSONSync(packageJsonPath, {
    throws: shouldThrow,
  }) as PackageJson;
}
