import path from "node:path"

const { root } = path.parse(process.cwd())

export const native = (file: string) =>
  path.sep === "/" ? file : `${root.slice(0, -1)}${file.replaceAll("/", path.sep)}`
