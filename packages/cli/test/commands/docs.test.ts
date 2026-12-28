import { describe, expect, it, vi } from "vitest"

import { normalizeLinks } from "../../src/commands/docs.ts"

vi.mock(
  "../../src/registry/constants.ts",
  async (importOriginal) => ({
    ...(await importOriginal<
      typeof import("../../src/registry/constants.ts")
    >()),
    SITE_URL: "http://localhost:4000",
  })
)

describe("normalizeLinks", () => {
  it("points ui.statosphere.dev links at SITE_URL", () => {
    expect(
      normalizeLinks({
        doc: "https://ui.statosphere.dev/docs/components/button",
        home: "https://ui.statosphere.dev",
      })
    ).toEqual({
      doc: "http://localhost:4000/docs/components/button",
      home: "http://localhost:4000",
    })
  })

  it("leaves other hosts alone", () => {
    const links = {
      lookalike: "https://ui.statosphere.dev.example.com/docs",
      other: "https://base-ui.com/react/components/button",
    }
    expect(normalizeLinks(links)).toEqual(links)
  })
})
