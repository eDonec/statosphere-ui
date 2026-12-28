import path from "node:path";

export function relativePath(from: string, to: string) {
  return path.relative(from, to).split(path.sep).join("/");
}
