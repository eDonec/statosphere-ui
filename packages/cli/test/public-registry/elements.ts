import { getDescendants, isCallExpression, parseModule } from "../../src/codemod/parse.ts"
import { types as t } from "../../src/codemod/types.ts"

export interface Part {
  text: string
  isMerged?: boolean
  choices: Record<string, string>
}

export interface Element {
  id: string
  tag: string
  slot?: string
  parts: Part[]
  children: Element[]
  isLast: boolean
  isWhole: boolean
}

type Value = t.Node | null | undefined
interface Module {
  path: string
  file: t.File
  functions: t.Node[]
}
interface Env {
  module: Module
  at: t.Node
  given: Map<string, Part[]>
}

const GIVEN = new Set(["class", "look", "className"])
const isInside = (node: t.Node, container: t.Node) => container.start! <= node.start! && node.end! <= container.end!

function unwrap(node: Value): t.Node | undefined {
  let current = node
  while (current && ["TSAsExpression", "TSSatisfiesExpression", "TSNonNullExpression", "ParenthesizedExpression"].includes(current.type)) {
    current = (current as t.TSAsExpression).expression
  }
  return current ?? undefined
}

export class Sources {
  readonly open = new Set<string>()
  private readonly modules = new Map<string, Module>()

  constructor(private readonly codeOf: (path: string) => string | undefined) {}

  private module(path: string) {
    const known = this.modules.get(path)
    if (known) return known
    const code = this.codeOf(path)
    if (code === undefined) return undefined
    const file = parseModule(code)
    const module = { path, file, functions: getDescendants(file, t.isFunction) }
    this.modules.set(path, module)
    return module
  }

  read(path: string): Element[] {
    const module = this.module(path)!
    const elements: Element[] = []
    let count = 0
    const visit = (node: t.Node, siblings: Element[] | undefined): void => {
      if (node.type === "JSXElement") {
        const name = node.openingElement.name
        const tag = name.type === "JSXIdentifier" ? name.name : "?"
        const attributes = node.openingElement.attributes.filter((attribute) => t.isJSXAttribute(attribute))
        const valueOf = (wanted: string) =>
          attributes.find(({ name }) => name.type === "JSXIdentifier" && name.name === wanted)?.value
        const slot = valueOf("data-slot")
        const given = valueOf("class")
        const env = { module, at: node, given: new Map() }
        const own = given ? this.resolve(given, env) : []
        const outer = /^[A-Z]/.test(tag) ? this.component(tag, env, own, attributes) : undefined
        const element: Element = {
          id: `${path}#${count++} <${tag}${t.isStringLiteral(slot) ? ` ${slot.value}` : ""}>`,
          tag: outer?.tag ?? this.tagOf(tag, attributes),
          slot: t.isStringLiteral(slot) ? slot.value : outer?.slot,
          parts: outer?.parts ?? own,
          children: [],
          isLast: false,
          isWhole: !node.children.some((child) => child.type === "JSXExpressionContainer" && child.expression.type !== "JSXEmptyExpression"),
        }
        siblings?.push(element)
        elements.push(element)
        for (const attribute of node.openingElement.attributes) visit(attribute, undefined)
        for (const child of node.children) visit(child, element.children)
        const last = node.children.filter((child) => child.type !== "JSXText" || child.value.trim()).at(-1)
        if (last?.type === "JSXElement" && element.children.length > 0) element.children.at(-1)!.isLast = true
        return
      }
      if (t.isObjectProperty(node) && isCallExpression(node.value) && t.isIdentifier(node.value.callee) && node.value.callee.name === "cn") {
        const name = t.isIdentifier(node.key) ? node.key.name : "?"
        const parts = this.resolve(node.value, { module, at: node, given: new Map() })
        elements.push({ id: `${path}#${count++} <${name}>`, tag: "?", parts, children: [], isLast: false, isWhole: false })
      }
      for (const key of t.VISITOR_KEYS[node.type]) {
        const value = (node as unknown as Record<string, unknown>)[key]
        for (const child of Array.isArray(value) ? value : [value]) if (t.isNode(child)) visit(child, siblings)
      }
    }
    visit(module.file.program, undefined)
    return elements
  }

  private tagOf(tag: string, attributes: t.JSXAttribute[]) {
    if (tag !== "Slot") return /Icon/.test(tag) ? "svg" : tag
    const of = attributes.find(({ name }) => name.name === "of")?.value
    return (of && getDescendants(of, (node): node is t.JSXIdentifier => node.type === "JSXIdentifier")[0]?.name) || "?"
  }

  private component(tag: string, env: Env, own: Part[], attributes: t.JSXAttribute[]) {
    const found = this.find(tag, env)
    if (!found || (!t.isFunction(found.node) && !isCallExpression(found.node))) return undefined
    const key = `${found.module.path}:${tag}`
    if (this.active.has(key)) return undefined
    const classes = getDescendants(found.node, t.isJSXAttribute).filter(
      ({ name, value }) =>
        name.name === "class" && value && getDescendants(value, t.isIdentifier).some((node) => this.isGiven(node, { ...env, module: found.module, at: node }))
    )
    const target = classes[0]
    if (!target) return undefined
    const element = getDescendants(found.node, t.isJSXElement).find(({ openingElement }) => openingElement.attributes.includes(target))!
    this.active.add(key)
    const chosen = Object.fromEntries(
      attributes.flatMap(({ name, value }) => (typeof name.name === "string" && t.isStringLiteral(value) ? [[`${name.name}`, value.value]] : []))
    )
    const parts = this.resolve(target.value!, { module: found.module, at: target, given: new Map([["class", own]]) })
      .filter(({ choices }) => Object.entries(choices).every(([group, choice]) => !(group.replace(/.*\//, "") in chosen) || chosen[group.replace(/.*\//, "")] === choice))
    const inner = element.openingElement.name.type === "JSXIdentifier" ? element.openingElement.name.name : "?"
    const attributesOf = element.openingElement.attributes.filter((attribute) => t.isJSXAttribute(attribute))
    const slot = attributesOf.find(({ name }) => name.name === "data-slot")?.value
    this.active.delete(key)
    return { parts, tag: this.tagOf(inner, attributesOf), slot: t.isStringLiteral(slot) ? slot.value : undefined }
  }
  private readonly active = new Set<string>()

  private isGiven(node: t.Identifier, { module }: Env) {
    return module.functions.some(
      (scope) =>
        t.isFunction(scope) &&
        isInside(node, scope) &&
        scope.params.some((param) =>
          getDescendants(param, t.isObjectProperty).some(
            ({ key, value }) =>
              key.type === "Identifier" && GIVEN.has(key.name) && t.isIdentifier(value) && value.name === node.name
          )
        )
    )
  }

  private find(name: string, { module, at }: Env): { node: t.Node; module: Module } | undefined {
    const candidates = getDescendants(module.file, (node): node is t.VariableDeclarator | t.FunctionDeclaration =>
      (node.type === "VariableDeclarator" || node.type === "FunctionDeclaration") && t.isIdentifier(node.id) && node.id.name === name
    ).flatMap((node) => {
      const scope = module.functions.filter((candidate) => candidate !== node && isInside(node, candidate)).at(-1)
      return !scope || isInside(at, scope) ? [{ node, size: scope ? scope.end! - scope.start! : Infinity }] : []
    })
    const nearest = candidates.sort((a, b) => a.size - b.size)[0]?.node
    if (nearest) {
      const node = nearest.type === "VariableDeclarator" ? unwrap(nearest.init) : nearest
      return node && { node, module }
    }
    for (const statement of module.file.program.body) {
      if (statement.type !== "ImportDeclaration") continue
      const specifier = statement.specifiers.find(({ local }) => local.name === name)
      const from = specifier && this.module(statement.source.value.replace(/^@\/registry\/[^/]+\//, ""))
      if (from && specifier.type === "ImportSpecifier" && t.isIdentifier(specifier.imported)) {
        return this.find(specifier.imported.name, { module: from, at: from.file.program, given: new Map() })
      }
    }
    return undefined
  }

  private leaveOpen(node: t.Node, { module }: Env) {
    this.open.add(`${module.path}: ${this.codeOf(module.path)!.slice(node.start!, node.end!)}`)
  }

  private readonly ids = new WeakMap<t.Node, string>()

  private idOf(node: t.Node, { path, file }: Module) {
    const known = this.ids.get(node)
    if (known) return known
    const alike = getDescendants(file, (one): one is t.Node => one.type === node.type)
    alike.forEach((one, index) => this.ids.set(one, `${path}:${node.type}${index}`))
    return this.ids.get(node) ?? path
  }

  resolve(value: Value, env: Env): Part[] {
    const node = unwrap(value)
    if (!node || node.type === "NullLiteral" || node.type === "BooleanLiteral") return []
    const id = this.idOf(node, env.module)
    const under = (parts: Part[], group: string, choice: string) =>
      parts.map((part) => ({ ...part, choices: { ...part.choices, [group]: choice } }))
    const merged = (nodes: Value[]) => nodes.flatMap((one) => this.resolve(one, env))
    switch (node.type) {
      case "StringLiteral":
        return [{ text: node.value, choices: {} }]
      case "JSXExpressionContainer":
        return this.resolve(node.expression, env)
      case "TemplateLiteral":
        return node.quasis.flatMap((quasi, index) => [
          { text: quasi.value.raw, choices: {} },
          ...this.resolve(node.expressions[index], env),
        ])
      case "ConditionalExpression":
        return [...under(this.resolve(node.consequent, env), id, "yes"), ...under(this.resolve(node.alternate, env), id, "no")]
      case "LogicalExpression":
        return node.operator === "&&"
          ? under(this.resolve(node.right, env), id, "yes")
          : [...under(this.resolve(node.left, env), id, "left"), ...under(this.resolve(node.right, env), id, "right")]
      case "ArrayExpression":
        return merged(node.elements)
      case "ObjectExpression":
        return node.properties.flatMap((property) =>
          t.isObjectProperty(property)
            ? under(this.resolve(property.value, env), id, t.isIdentifier(property.key) ? property.key.name : t.isStringLiteral(property.key) ? property.key.value : "?")
            : []
        )
      case "ArrowFunctionExpression":
        return this.resolve(node.body, env)
      case "FunctionDeclaration":
      case "BlockStatement":
        return merged(getDescendants(node, (one): one is t.ReturnStatement => one.type === "ReturnStatement").map(({ argument }) => argument))
      case "MemberExpression":
        return this.member(node, env)
      case "Identifier": {
        if (node.name === "undefined") return []
        if (this.isGiven(node, env)) return env.given.get("class") ?? []
        const found = this.find(node.name, env)
        if (found) return this.resolve(found.node, { ...env, module: found.module, at: found.node })
        break
      }
      case "CallExpression":
      case "OptionalCallExpression": {
        const callee = t.isIdentifier(node.callee) ? node.callee.name : ""
        if (node.callee.type === "MemberExpression" && t.isIdentifier(node.callee.property) && node.callee.property.name === "join") {
          return this.resolve(node.callee.object, env)
        }
        if (callee === "cn") return merged(node.arguments).map((part) => ({ ...part, isMerged: true }))
        if (callee === "String") return merged(node.arguments)
        if (callee === "variants") return this.variants(node, env).map((part) => ({ ...part, isMerged: true }))
        const found = callee ? this.find(callee, env) : undefined
        if (found) {
          const args = node.arguments.map(unwrap).filter((argument) => t.isObjectExpression(argument))
          const given = args.flatMap(({ properties }) => properties).find((property) => t.isObjectProperty(property) && t.isIdentifier(property.key) && property.key.name === "class")
          return [
            ...this.resolve(found.node, { ...env, module: found.module, at: found.node }),
            ...(t.isObjectProperty(given) ? this.resolve(given.value, env) : []),
          ]
        }
        break
      }
    }
    this.leaveOpen(node, env)
    return []
  }

  private variants(node: t.CallExpression | t.OptionalCallExpression, env: Env): Part[] {
    const [base, config] = node.arguments.map(unwrap)
    const id = this.idOf(node, env.module)
    const groupsNode = t.isObjectExpression(config)
      ? config.properties.find((property) => t.isObjectProperty(property) && t.isIdentifier(property.key) && property.key.name === "variants")
      : undefined
    let groups = t.isObjectProperty(groupsNode) ? unwrap(groupsNode.value) : undefined
    if (t.isIdentifier(groups)) groups = this.find(groups.name, env)?.node
    return [
      ...this.resolve(base, env),
      ...(t.isObjectExpression(groups) ? groups.properties : []).flatMap((group) => {
        const looks = t.isObjectProperty(group) ? unwrap(group.value) : undefined
        const name = t.isObjectProperty(group) && t.isIdentifier(group.key) ? group.key.name : "?"
        return (t.isObjectExpression(looks) ? looks.properties : []).flatMap((look) =>
          t.isObjectProperty(look)
            ? this.resolve(look.value, env).map((part) => ({
                ...part,
                choices: { ...part.choices, [`${id}/${name}`]: t.isIdentifier(look.key) ? look.key.name : t.isStringLiteral(look.key) ? look.key.value : "?" },
              }))
            : []
        )
      }),
    ]
  }

  private member(node: t.MemberExpression, env: Env): Part[] {
    const object = unwrap(node.object)
    let target = t.isIdentifier(object) ? this.find(object.name, env) : undefined
    if (object?.type === "MemberExpression") {
      const parts = this.member(object, env)
      const name = !node.computed && t.isIdentifier(node.property) ? node.property.name : undefined
      return name ? parts.filter(({ choices }) => Object.values(choices).includes(name)) : parts
    }
    if (target?.node.type === "ConditionalExpression") {
      const { consequent, alternate } = target.node
      const id = this.idOf(target.node, target.module)
      return [consequent, alternate].flatMap((branch, index) =>
        this.pick(unwrap(branch), node, { ...env, module: target!.module, at: branch }).map((part) => ({ ...part, choices: { ...part.choices, [id]: String(index) } }))
      )
    }
    if (target) return this.pick(target.node, node, { ...env, module: target.module, at: target.node })
    this.leaveOpen(node, env)
    return []
  }

  private pick(object: t.Node | undefined, node: t.MemberExpression, env: Env): Part[] {
    if (!t.isObjectExpression(object)) {
      if (object?.type === "MemberExpression" || object?.type === "Identifier") {
        const parts = this.resolve(object, env)
        const name = !node.computed && t.isIdentifier(node.property) ? node.property.name : undefined
        return name ? parts.filter(({ choices }) => Object.values(choices).includes(name)) : parts
      }
      this.leaveOpen(node, env)
      return []
    }
    if (!node.computed && t.isIdentifier(node.property)) {
      const name = node.property.name
      const property = object.properties.find(
        (one): one is t.ObjectProperty => t.isObjectProperty(one) && ((t.isIdentifier(one.key) && one.key.name === name) || (t.isStringLiteral(one.key) && one.key.value === name))
      )
      return property ? this.resolve(property.value, env) : []
    }
    return this.resolve(object, env)
  }
}
