import { describe, expect, it } from "vitest"

import { mergeClassTemplates } from "../../scripts/registry/classes.ts"

describe("mergeClassTemplates", () => {
  it("keeps the user's class last when the look is joined in a template", () => {
    expect(
      mergeClassTemplates(
        `export function Button({ class: look, variant }) {
  const own = cn("inline-flex", look);
  return <button class={\`\${own} \${looks.variant[variant]} shrink-0\`} />;
}
`,
        "button.tsx"
      )
    ).toBe(`export function Button({ class: look, variant }) {
  return <button class={cn("inline-flex", looks.variant[variant], "shrink-0", look)} />;
}
`)
  })

  it("keeps the constant while something else reads it", () => {
    const merged = mergeClassTemplates(
      `function A({ look, size }) {
  const own = cn("a", look);
  return size ? <i class={\`\${own} \${sizes[size]}\`} /> : <b class={own} />;
}
`,
      "a.tsx"
    )
    expect(merged).toContain('const own = cn("a", look);')
    expect(merged).toContain('<i class={cn("a", sizes[size], look)} />')
    expect(merged).toContain("<b class={own} />")
  })

  it("stops for a join where the user's class would not win", () => {
    expect(() =>
      mergeClassTemplates(
        "function A({ class: look }) {\n  return <i class={`flex ${look}`} />;\n}\n",
        "a.tsx"
      )
    ).toThrow(/^a\.tsx: the class `flex \$\{look\}` joins "look" without cn\(\)/)
  })

  it("leaves templates that hold no merged class", () => {
    const code = "const a = (n) => <i id={`item-${n}`} />;\n"
    expect(mergeClassTemplates(code, "a.tsx")).toBe(code)
  })

  it("leaves a template alone that uses the name of another component's classes", () => {
    const code = `function A({ class: look }) {
  const own = cn("a", look);
  return <Part attributes={{ class: own }} />;
}
function B({ style }) {
  const own = styleText(style);
  return <i style={\`\${own}top:0\`} />;
}
`
    expect(mergeClassTemplates(code, "a.tsx")).toBe(code)
  })
})
