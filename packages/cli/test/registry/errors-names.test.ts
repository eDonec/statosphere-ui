import { expect, it } from "vitest";
import { RegistryNotConfiguredError } from "../../src/registry/errors.ts";

it("says where the components are to someone who asks for those of shadcn", () => {
  expect(new RegistryNotConfiguredError("@shadcn").suggestion).toContain("@statosphere");
  expect(new RegistryNotConfiguredError("@acme").suggestion).toContain("components.json");
});
