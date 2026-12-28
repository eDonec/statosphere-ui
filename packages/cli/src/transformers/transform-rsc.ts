import { getText, parseTransformInput } from "../codemod/parse.ts"
import {
  getStatementsWithComments,
  removeStatement,
} from "../codemod/statements.ts"
import { type Transformer } from "./index.ts"

const directiveRegex = /^["']use client["']$/g

export const transformRsc: Transformer = (code, { config, filename }) => {
  if (config.rsc) {
    return code
  }

  const file = parseTransformInput(code)
  if (!file) {
    if (!/\.([cm]?[jt]sx?|json)$/.test(filename)) {
      directiveRegex.lastIndex = 0
    }
    return code
  }

  const statements = getStatementsWithComments(code, file.program)
  const index = statements.findIndex(
    ({ node }) =>
      node?.type === "ExpressionStatement" || node?.type === "Directive"
  )
  if (
    index !== -1 &&
    directiveRegex.test(getText(code, statements[index].node!))
  ) {
    return removeStatement(code, statements, index)
  }

  return code
}
