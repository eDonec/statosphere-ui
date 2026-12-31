import { expect, it } from "vitest";
import { registriesFor } from "../../src/mcp/index.ts";

it("looks in the built-in registry and the configured ones when none is named", () => {
  expect(registriesFor(undefined)).toEqual(["@statosphere"]);
  expect(registriesFor([], { registries: { "@acme": "https://acme.com/r/{name}.json" } })).toEqual(["@statosphere", "@acme"]);
  expect(registriesFor(["@acme"])).toEqual(["@acme"]);
});
