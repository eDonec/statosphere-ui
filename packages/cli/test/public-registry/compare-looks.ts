import path from "node:path"
import { __unstable__loadDesignSystem as loadDesignSystem } from "@tailwindcss/node"
import { twMerge } from "cn"

import { type Declaration, readDeclarations, wins } from "./cascade.ts"
import { type Element, type Part, Sources } from "./elements.ts"

export const UI = path.resolve(import.meta.dirname, "../../../ui")

const canMeet = (a: Record<string, string>, b: Record<string, string>) =>
  Object.entries(a).every(([group, choice]) => b[group] === undefined || b[group] === choice)

async function readStyle(file: string) {
  const system = await loadDesignSystem(`@import "tailwindcss"; @import "./ui.css"; @import "${file}";`, {
    base: path.join(UI, "src/styles"),
  })
  const known = new Map<string, Named[]>()
  return {
    learn(names: string[]) {
      const css = system.candidatesToCss(names)
      const orders = new Map(system.getClassOrder(names))
      names.forEach((name, index) => {
        const declarations = css[index] ? readDeclarations(css[index], name, Number(orders.get(name) ?? 0)) : []
        known.set(name, declarations.map((one) => ({ ...one, name })))
      })
    },
    read: (names: string[]) => names.flatMap((name) => known.get(name)!),
  }
}

type Named = Declaration & { name: string }
interface Active extends Named {
  choices: Record<string, string>
}

const isKnown = (selector: string, child: Element) => {
  const tag = /^:is\((\w+)\)|^(\w+)/.exec(selector)
  if (tag && child.tag !== "?" && (tag[1] ?? tag[2]) !== child.tag) return false
  const slot = /\[data-slot="?([\w-]+)"?\]/.exec(selector.replace(/:(?:not|has)\((?:[^()]|\([^()]*\))*\)/g, ""))
  if (slot && child.slot && slot[1] !== child.slot) return false
  return !(/:(?:nth-last-child\(1 |last-child)/.test(selector) && !child.isLast)
}

function readElement(element: Element, parents: { element: Element; isDirect: boolean }[], read: (names: string[]) => Named[]) {
  const tokensOf = (parts: Part[], choices: Record<string, string>) => {
    const met = parts.filter((part) => canMeet(part.choices, choices) && Object.keys(part.choices).every((group) => group in choices))
    const textOf = (isMerged: boolean) => met.filter((part) => Boolean(part.isMerged) === isMerged).map(({ text }) => text).join(" ")
    return [...new Set(`${textOf(false)} ${twMerge(textOf(true))}`.split(/\s+/).filter(Boolean))]
  }
  return (choices: Record<string, string>): Active[] => {
    const own = read(tokensOf(element.parts, choices)).map((one) => ({ ...one, choices }))
    const inherited = parents.flatMap(({ element: parent, isDirect }) =>
      read(tokensOf(parent.parts, choices)).flatMap((one) => {
        const found = /^(>|\s)\s*(.+?)(::[\w-]+)?$/s.exec(one.target)
        if (!found || (found[1] === ">" && !isDirect) || /[\s>+~]/.test(found[2].replace(/\[[^\]]*\]|\([^)]*\)|\((?:[^()]|\([^()]*\))*\)/g, "")) || !isKnown(found[2], element)) return []
        return [{ ...one, choices, target: found[3] ?? "", conditions: [...one.conditions.map((condition) => `parent ${condition}`), `child ${found[2]}`] }]
      })
    )
    return [...own, ...inherited]
  }
}

function winners(active: Active[], scenario: Set<string>) {
  const best = new Map<string, Active>()
  for (const one of active) {
    if (!one.conditions.every((condition) => scenario.has(condition))) continue
    const key = `${one.target} ${one.property}`
    const other = best.get(key)
    if (!other || wins(one.rank, other.rank)) best.set(key, one)
  }
  return best
}

const MARKERS = new Set(["cn-menu-target", "cn-menu-translucent"])

const settle = (one: Active | undefined, all: Map<string, Active>): string | undefined =>
  one?.property === "line-height" && one.value === "inherit"
    ? undefined
    : one?.value.replace(/var\((--tw-[\w-]+)(?:,\s*((?:[^()]|\([^()]*\))*))?\)/g, (_, name: string, fallback = "") => all.get(`${one.target} ${name}`)?.value ?? fallback)

const isImpossible = (conditions: string[]) =>
  conditions.some((one) =>
    conditions.some((other) => {
      if (one === other) return false
      const [a, b] = [one, other].map((text) => /^(.*\[[\w-]+)="?([\w-]+)"?\](.*)$/s.exec(text))
      return Boolean(a && b && a[1] === b[1] && a[3] === b[3] && a[2] !== b[2])
    })
  )

export interface Side {
  codeOf: (file: string) => string
  style: string
}

export async function compareLooks(files: Set<string>, mine: Side, their: Side) {
  const { learn, read } = await readStyle(mine.style)
  const other = mine.style === their.style ? { learn, read } : await readStyle(their.style)
  const sourcesOf = (codeOf: (file: string) => string) =>
    new Sources((name) => {
      const file = ["", ".tsx", ".ts"].map((end) => `${name}${end}`).find((one) => files.has(one))
      return file && codeOf(file)
    })
  const ours = sourcesOf(mine.codeOf)
  const theirs = sourcesOf(their.codeOf)
  const differences = new Map<string, { place: string; expected: string; found: string; when: string }>()
  const pairs = [...files].filter((file) => file.endsWith(".tsx")).map((file) => [file, ours.read(file), theirs.read(file)] as const)
  const names = [...new Set(pairs.flatMap(([, ...both]) => both.flat().flatMap(({ parts }) => parts.flatMap(({ text }) => text.split(/\s+/)))))].filter(Boolean)
  learn(names)
  other.learn(names)
  for (const [file, own, written] of pairs) {
    if (written.map(({ id }) => id).join() !== own.map(({ id }) => id).join()) throw new Error(`${file}: the elements differ.`)
    const parentsOf = (all: Element[]) => {
      const found = new Map<Element, { element: Element; isDirect: boolean }[]>()
      const visit = (element: Element, parents: Element[]) => {
        found.set(element, parents.map((parent, index) => ({ element: parent, isDirect: index === 0 })))
        for (const child of element.children) visit(child, [element, ...parents])
      }
      for (const element of all) if (!found.has(element)) visit(element, [])
      return found
    }
    const [ownParents, writtenParents] = [parentsOf(own), parentsOf(written)]
    own.forEach((element, index) => {
      const groups = new Map<string, Set<string>>()
      for (const { choices } of [element, ...ownParents.get(element)!.map((parent) => parent.element)].flatMap(({ parts }) => parts)) {
        for (const [group, choice] of Object.entries(choices)) groups.set(group, (groups.get(group) ?? new Set()).add(choice))
      }
      let combinations: Record<string, string>[] = [{}]
      for (const [group, all] of groups) {
        const next = combinations.flatMap((one) => [...all].map((choice) => ({ ...one, [group]: choice })))
        combinations = next.length > 48 ? combinations.map((one, at) => ({ ...one, [group]: [...all][at % all.size] })) : next
      }
      const readOwn = readElement(element, ownParents.get(element)!, read)
      const readWritten = readElement(written[index], writtenParents.get(written[index])!, other.read)
      for (const choices of combinations) {
        const [a, b] = [readOwn(choices), readWritten(choices)]
        const byProperty = new Map<string, Active[]>()
        for (const one of [...a, ...b]) {
          const key = `${one.target} ${one.property}`
          byProperty.set(key, [...(byProperty.get(key) ?? []), one])
        }
        for (const [key, all] of byProperty) {
          if (element.isWhole && element.children.length > 0 && /^[>\s]/.test(all[0].target)) continue
          const ownOnes = a.filter((one) => `${one.target} ${one.property}` === key)
          const theirOnes = b.filter((one) => `${one.target} ${one.property}` === key)
          const conditions = [...new Map(all.map((one) => [one.conditions.join("\n"), one.conditions])).values()]
          const scenarios = conditions.flatMap((one, at) => conditions.slice(at).map((two) => [...new Set([...one, ...two])])).filter((one) => !isImpossible(one))
          for (const scenario of scenarios) {
            const active = new Set(scenario)
            const [expected, found] = [winners(ownOnes, active).get(key), winners(theirOnes, active).get(key)]
            if (expected?.value === found?.value || MARKERS.has(expected?.name ?? "") || MARKERS.has(found?.name ?? "")) continue
            if (settle(expected, winners(a, active)) === settle(found, winners(b, active))) continue
            const difference = { place: `${element.id} ${key.trim()}`, expected: String(expected?.name), found: String(found?.name), when: scenario.join(" and ") }
            const name = `${difference.place} ${difference.expected} ${difference.found}`
            if (!differences.has(name)) differences.set(name, difference)
          }
        }
      }
    })
  }
  return { differences: [...differences.values()], open: new Set([...ours.open, ...theirs.open]) }
}

