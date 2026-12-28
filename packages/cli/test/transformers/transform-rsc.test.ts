import type { Config } from "../../src/get-config.ts"
import { transformRsc } from "../../src/transformers/transform-rsc.ts"
import { afterEach, beforeEach, describe, expect, it } from "vitest"

import { transform } from "../../src/transformers/index.ts"

it("transform rsc", async () => {
  expect(
    await transform({
      filename: "test.ts",
      raw: `import * as React from "react"
import { Foo } from "bar"
    `,
      config: {
        tsx: true,
        rsc: true,
      } as Config,
    })
  ).toMatchSnapshot()

  expect(
    await transform({
      filename: "test.ts",
      raw: `"use client"

      import * as React from "react"
import { Foo } from "bar"
    `,
      config: {
        tsx: true,
        rsc: true,
      } as Config,
    })
  ).toMatchSnapshot()

  expect(
    await transform({
      filename: "test.ts",
      raw: `"use client"

      import * as React from "react"
import { Foo } from "bar"
    `,
      config: {
        tsx: true,
        rsc: false,
      } as Config,
    })
  ).toMatchSnapshot()

  expect(
    await transform({
      filename: "test.ts",
      raw: `"use foo"

      import * as React from "react"
import { Foo } from "bar"

"use client"
    `,
      config: {
        tsx: true,
        rsc: false,
      } as Config,
    })
  ).toMatchSnapshot()

  expect(
    await transform({
      filename: "test.ts",
      raw: `'use client'

      import * as React from 'react'
import { Foo } from 'bar'
    `,
      config: {
        tsx: true,
        rsc: true,
      } as Config,
    })
  ).toMatchSnapshot()

  expect(
    await transform({
      filename: "test.ts",
      raw: `'use client'

      import * as React from 'react'
import { Foo } from 'bar'
    `,
      config: {
        tsx: true,
        rsc: false,
      } as Config,
    })
  ).toMatchSnapshot()

  expect(
    await transform({
      filename: "test.ts",
      raw: `'use foo'

      import * as React from 'react'
import { Foo } from 'bar'

'use client'
    `,
      config: {
        tsx: true,
        rsc: false,
      } as Config,
    })
  ).toMatchSnapshot()
})

describe("transformRsc", () => {
  const rsc = (raw: string, rscEnabled = false) =>
    transform(
      {
        filename: "component.tsx",
        raw,
        config: { tsx: true, rsc: rscEnabled } as Config,
      },
      [transformRsc]
    )

  const rscFullText = (raw: string) =>
    transform(
      {
        filename: "component.tsx",
        raw,
        config: { tsx: true, rsc: false } as Config,
        transformJsx: true,
      },
      [transformRsc]
    )

  const resetDirectiveRegex = () => rsc(`"use foo"\n`)

  beforeEach(resetDirectiveRegex)
  afterEach(resetDirectiveRegex)

  it("resets the regex on a CSS file, which ts-morph tested and failed", async () => {
    const raw = `"use client"

import * as React from "react"
`
    expect(await rsc(raw)).toBe(`import * as React from "react"
`)
    await transform(
      {
        filename: "globals.css",
        raw: `@import "tailwindcss";\n`,
        config: { tsx: true, rsc: false } as Config,
      },
      [transformRsc]
    )
    expect(await rsc(raw)).toBe(`import * as React from "react"
`)
  })

  it("consecutive removals alternate because the regex is global", async () => {
    const raw = `"use client"

import * as React from "react"
`
    await resetDirectiveRegex()
    expect(await rsc(raw)).toBe(`import * as React from "react"
`)
    expect(await rsc(raw)).toBe(raw)
    expect(await rsc(raw)).toBe(`import * as React from "react"
`)
  })

  it('keeps "use client"; with a semicolon', async () => {
    const raw = `"use client";

import * as React from "react";
`
    expect(await rsc(raw)).toBe(raw)
  })

  it("removes 'use client' with single quotes", async () => {
    expect(
      await rsc(`'use client'

import * as React from 'react'
`)
    ).toBe(`import * as React from 'react'
`)
  })

  it("removes the directive after a leading line comment", async () => {
    const raw = `// Copyright (c) shadcn

"use client"

import * as React from "react"
`
    expect(await rsc(raw)).toBe(`import * as React from "react"
`)

    await resetDirectiveRegex()
    expect(await rscFullText(raw)).toBe(`// Copyright (c) shadcn
import * as React from "react"
`)
  })

  it("removes a JSDoc block before the directive", async () => {
    expect(
      await rscFullText(`/**
 * @license MIT
 */
"use client"

import * as React from "react"
`)
    ).toBe(`import * as React from "react"
`)
  })

  it("removes a trailing comment on the directive line", async () => {
    expect(
      await rscFullText(`"use client" // client only

import * as React from "react"
`)
    ).toBe(`import * as React from "react"
`)
  })

  it('removes "use client" when it is not the first statement', async () => {
    expect(
      await rsc(`import * as React from "react"

// client
"use client"

export function A() {
  return null
}
`)
    ).toBe(`import * as React from "react"

// client

export function A() {
  return null
}
`)
  })

  it('keeps "use client" after another expression statement', async () => {
    expect(
      await rsc(`import * as React from "react"

console.log("loaded")
"use client"
`)
    ).toBe(`import * as React from "react"

console.log("loaded")
"use client"
`)
  })

  it("keeps the directive when rsc is true", async () => {
    const raw = `"use client"

import * as React from "react"
`
    expect(await rsc(raw, true)).toBe(raw)
  })

  it("keeps other directives", async () => {
    const raw = `"use server"

export async function action() {}
`
    expect(await rsc(raw)).toBe(raw)
  })

  it("CRLF input", async () => {
    expect(
      await rsc(`"use client"\r\n\r\nimport * as React from "react"\r\n`)
    ).toBe(`import * as React from "react"\r\n`)
  })

  it("a file that only contains the directive", async () => {
    expect(await rsc(`"use client"\n`)).toBe(``)
  })

  it.each([
    [
      `function a() {}\n\n"use client"\n\nfunction b() {}\n`,
      `function a() {}\n\nfunction b() {}\n`,
    ],
    [
      `import a from "a"\n"use client"\nimport b from "b"\n`,
      `import a from "a"\nimport b from "b"\n`,
    ],
    [
      `#!/usr/bin/env node\n"use client"\n\nconsole.log(1)\n`,
      `console.log(1)\n`,
    ],
  ])("separates the statements around it: %j", async (raw, expected) => {
    expect(await rscFullText(raw)).toBe(expected)
  })
})
