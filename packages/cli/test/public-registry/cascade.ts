import postcss, { type Container } from "postcss"

export interface Declaration {
  target: string
  conditions: string[]
  property: string
  value: string
  rank: number[]
}

const SIDES = ["top", "right", "bottom", "left"]
const CORNERS = ["top-left", "top-right", "bottom-right", "bottom-left"]
const LONGHANDS: Record<string, string[]> = {
  "border-radius": CORNERS.map((corner) => `border-${corner}-radius`),
  "border-start-start-radius": ["border-top-left-radius"],
  "border-start-end-radius": ["border-top-right-radius"],
  "border-end-end-radius": ["border-bottom-right-radius"],
  "border-end-start-radius": ["border-bottom-left-radius"],
  "inline-size": ["width"],
  "block-size": ["height"],
  "min-inline-size": ["min-width"],
  "min-block-size": ["min-height"],
  "max-inline-size": ["max-width"],
  "max-block-size": ["max-height"],
  gap: ["row-gap", "column-gap"],
  overflow: ["overflow-x", "overflow-y"],
  transition: ["transition-property", "transition-duration", "transition-timing-function"],
  outline: ["outline-style", "outline-width", "outline-color"],
  flex: ["flex-grow", "flex-shrink", "flex-basis"],
}
const LOGICAL: Record<string, string[]> = {
  "-block": ["top", "bottom"],
  "-inline": ["left", "right"],
  "-block-start": ["top"],
  "-block-end": ["bottom"],
  "-inline-start": ["left"],
  "-inline-end": ["right"],
  "": SIDES,
}
for (const [part, sides] of Object.entries(LOGICAL)) {
  for (const box of ["margin", "padding", "scroll-margin", "scroll-padding"]) {
    LONGHANDS[`${box}${part}`] = sides.map((side) => `${box}-${side}`)
  }
  LONGHANDS[`inset${part}`] = sides
  for (const kind of ["style", "width", "color"]) {
    LONGHANDS[`border${part}-${kind}`] = sides.map((side) => `border-${side}-${kind}`)
  }
}

function splitTop(text: string, by: string) {
  const parts: string[] = []
  let depth = 0
  let from = 0
  for (let index = 0; index < text.length; index++) {
    const char = text[index]
    if (char === "\\") {
      index++
    } else if ("([".includes(char)) {
      depth++
    } else if (")]".includes(char)) {
      depth--
    } else if (char === by && depth === 0) {
      parts.push(text.slice(from, index))
      from = index + 1
    }
  }
  return [...parts, text.slice(from)].map((part) => part.trim())
}

type Specificity = [number, number, number]
const isMore = (a: number[], b: number[]) => {
  const at = a.findIndex((value, index) => value !== b[index])
  return at !== -1 && a[at] > b[at]
}

function specificityOf(selector: string): Specificity {
  const sum: Specificity = [0, 0, 0]
  const add = (other: Specificity) => other.forEach((value, index) => (sum[index] += value))
  const highest = (list: string) =>
    splitTop(list, ",").map(specificityOf).reduce((a, b) => (isMore(b, a) ? b : a), [0, 0, 0] as Specificity)
  for (let rest = selector; rest; ) {
    const call = /^:(where|is|not|has|nth-child|nth-last-child)\(/.exec(rest)
    if (call) {
      const end = endOfCall(rest, call[0].length)
      const inside = rest.slice(call[0].length, end - 1)
      if (call[1].startsWith("nth")) sum[1]++
      else if (call[1] !== "where") add(highest(inside))
      rest = rest.slice(end)
      continue
    }
    const [part, kind] = (
      [
        [/^\[(?:[^\]"']|"[^"]*"|'[^']*')*\]/, 1],
        [/^::[\w-]+(?:\([^)]*\))?/, 2],
        [/^:[\w-]+(?:\([^)]*\))?/, 1],
        [/^\.(?:\\.|[\w-])+/, 1],
        [/^&/, 1],
        [/^#[\w-]+/, 0],
        [/^[a-zA-Z][\w-]*/, 2],
        [/^[\s\S]/, -1],
      ] as const
    ).flatMap(([pattern, kind]) => {
      const found = pattern.exec(rest)?.[0]
      return found ? [[found, kind] as const] : []
    })[0]
    if (kind >= 0) sum[kind as 0]++
    rest = rest.slice(part.length)
  }
  return sum
}

function placeOf(selector: string): { conditions: string[]; target: string } {
  const nested = /^(.*):is\(/s.exec(selector.includes("&)") ? selector.slice(0, selector.lastIndexOf(":is(", selector.indexOf("&")) + 4) : "")
  if (nested) {
    const from = nested[0].length
    const end = endOfCall(selector, from)
    const inner = selector.slice(from, end - 1)
    if (inner.endsWith("&")) {
      const outer = placeOf(`&${selector.slice(end)}`)
      return { conditions: [...(nested[1] ? [`${nested[1]}&`] : []), ...placeOf(inner).conditions, ...outer.conditions], target: outer.target }
    }
  }
  const at = selector.lastIndexOf("&")
  if (at === -1) return { conditions: [selector], target: "" }
  if (at > 0) {
    const own = placeOf(selector.slice(at))
    return { conditions: [`${selector.slice(0, at)}&`, ...own.conditions], target: own.target }
  }
  const after = selector.slice(1)
  const pseudo = /::[\w-]+(?:\([^)]*\))?$/.exec(after)?.[0] ?? ""
  const { compound, rest } = splitCompound(pseudo ? after.slice(0, -pseudo.length) : after)
  return { conditions: atomsOf(compound), target: `${rest.replace(/\*(?=[[:])/g, "")}${pseudo}` }
}

function atomsOf(compound: string) {
  const atoms: string[] = []
  for (let rest = compound; rest; ) {
    const name = /^(?:::?[\w-]+|[.#](?:\\.|[\w-])+|\w[\w-]*|\[(?:[^\]"']|"[^"]*"|'[^']*')*\])/.exec(rest)?.[0] ?? rest[0]
    const end = rest[name.length] === "(" ? endOfCall(rest, name.length + 1) : name.length
    atoms.push(`&${rest.slice(0, end)}`)
    rest = rest.slice(end)
  }
  return atoms
}

function endOfCall(text: string, from: number) {
  let depth = 1
  let end = from
  for (; depth > 0 && end < text.length; end++) {
    if (text[end] === "\\") end++
    else if (text[end] === "(") depth++
    else if (text[end] === ")") depth--
  }
  return end
}

function unwrapIs(selector: string): string {
  if (!selector.startsWith(":is(")) return selector
  const end = endOfCall(selector, 4)
  const inner = selector.slice(4, end - 1)
  const rest = selector.slice(end)
  return inner.includes("&") && splitTop(inner, ",").length === 1 && !inner.endsWith(" &") ? `${inner}${rest}` : selector
}

function splitCompound(text: string) {
  let depth = 0
  for (let index = 0; index < text.length; index++) {
    const char = text[index]
    if (char === "\\") index++
    else if ("([".includes(char)) depth++
    else if (")]".includes(char)) depth--
    else if (depth === 0 && /[\s>+~]/.test(char)) return { compound: text.slice(0, index), rest: text.slice(index) }
  }
  return { compound: text, rest: "" }
}

const LAYERS: Record<string, number> = { "components.base.lowest": -1, "components.base": 0, components: 1 }
const STYLE_SCOPE = /:where\(\.style-[\w-]+ \*\)/
const postcssSafe = (text: string) => text.replace(/[\\^$.*+?()[\]{}|/]/g, "\\$&")

const escapeName = (name: string) =>
  name.replace(/^\d/, (digit) => `\\3${digit} `).replace(/[^\w-]/g, (char) => (char.charCodeAt(0) < 128 && char !== " " ? `\\${char}` : char))

export function readDeclarations(source: string, name: string, order: number): Declaration[] {
  const css = source.replaceAll(new RegExp(`\\.${postcssSafe(escapeName(name))}(?![\\w-])`, "g"), "&")
  const found: Declaration[] = []
  let index = 0
  const walk = (
    node: Container,
    state: { conditions: string[]; target: string; specificity: Specificity; layer: number }
  ) => {
    for (const child of node.nodes ?? []) {
      if (child.type === "atrule") {
        if (child.name === "layer") walk(child, { ...state, layer: LAYERS[child.params] ?? 2 })
        else if (child.name !== "property" && child.nodes) {
          walk(child, { ...state, conditions: [...state.conditions, `@${child.name} ${child.params}`] })
        }
      } else if (child.type === "rule") {
        const written = child.selector
          .replace(STYLE_SCOPE, "")
          .replace(/\[([\w-]+[~|^$*]?=)["']?([\w-]+)["']?\]/g, '[$1"$2"]')
          .replace(/\*(?=[[:])/g, "")
          .replace(/\s*([>,+])\s*/g, "$1")
        for (const selector of splitTop(written, ",").map(unwrapIs)) {
          const { conditions, target } = placeOf(selector)
          const own = specificityOf(node.type === "rule" ? selector.replace("&", "") : selector)
          walk(child, {
            ...state,
            conditions: state.target ? state.conditions : [...state.conditions, ...conditions],
            target: state.target ? `${state.target}${conditions.map((one) => one.slice(1)).join("")}${target}` : target,
            specificity: state.specificity.map((value, at) => value + own[at]) as Specificity,
          })
        }
      } else if (child.type === "decl") {
        const isImportant = Boolean(child.important)
        for (const property of longhandsOf(child.prop)) {
          found.push({
            target: state.target,
            conditions: [...new Set(state.conditions)].sort(),
            property,
            value: child.value,
            rank: [Number(isImportant), state.layer, ...state.specificity, order, index++],
          })
        }
      }
    }
  }
  walk(postcss.parse(css), { conditions: [], target: "", specificity: [0, 0, 0], layer: 2 })
  return found
}

const longhandsOf = (property: string): string[] =>
  LONGHANDS[property]?.flatMap((name) => (name === property ? [name] : longhandsOf(name))) ?? [property]

export const wins = isMore
