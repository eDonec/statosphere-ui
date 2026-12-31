import { inspect } from "node:util";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { getRegistryItems } from "../../src/registry/api.ts";
import { clearRegistryContext } from "../../src/registry/context.ts";
import { type RegistryError, RegistryUnreachableError } from "../../src/registry/errors.ts";
import { clearRegistryCache } from "../../src/registry/fetcher.ts";

const SECRET = "s3cr3t/with space";
const registries = {
  "@params": { url: "https://secrets.example/params/{name}.json?v=2", params: { token: "${TEST_TOKEN}", key: "fixed-key" } },
  "@query": "https://secrets.example/query/{name}.json?token=${TEST_TOKEN}",
  "@path": "https://secrets.example/${TEST_SEGMENT}/{name}.json",
  "@user": "https://name:${TEST_SEGMENT}@secrets.example/user/{name}.json",
};
const answers: Record<string, () => Response> = {
  unauthorized: () => HttpResponse.json({ message: "no" }, { status: 401 }),
  forbidden: () => HttpResponse.json({ message: "no" }, { status: 403 }),
  missing: () => HttpResponse.json({ message: "no" }, { status: 404 }),
  gone: () => HttpResponse.json({ message: "no" }, { status: 410 }),
  broken: () => HttpResponse.json({ message: "no" }, { status: 500 }),
  html: () => HttpResponse.html("<p>no</p>"),
  offline: () => HttpResponse.error(),
};
const server = setupServer(
  http.get("https://secrets.example/:kind/:file", ({ request, params }) => {
    const name = String(params.file).replace(".json", "");
    return name === "echo"
      ? HttpResponse.json({ message: `Cannot GET ${request.url} for ${SECRET}` }, { status: 500 })
      : answers[name]();
  }),
);

beforeAll(() => {
  vi.stubEnv("TEST_TOKEN", SECRET);
  vi.stubEnv("TEST_SEGMENT", "p4th-s3cr3t");
  server.listen({ onUnhandledRequest: "error" });
});
afterEach(() => {
  clearRegistryCache();
  clearRegistryContext();
});
afterAll(() => {
  server.close();
  vi.unstubAllEnvs();
});

async function fail(item: string) {
  const error = await getRegistryItems([item], { config: { registries } as never }).then(
    () => undefined,
    (reason: unknown) => reason as RegistryError & { url: string },
  );
  expect(error, item).toBeInstanceOf(Error);
  return error!;
}

describe("the secrets of a registry", () => {
  for (const registry of Object.keys(registries)) {
    for (const name of [...Object.keys(answers), "echo"]) {
      it(`are in no part of the error of ${registry}/${name}`, async () => {
        const error = await fail(`${registry}/${name}`);
        const shown = [error.message, error.url, String(error.cause), JSON.stringify(error), inspect(error, { depth: 9 })].join("\n");
        for (const secret of [SECRET, encodeURIComponent(SECRET), encodeURI(SECRET), "s3cr3t", "fixed-key", "p4th"]) {
          expect(shown).not.toContain(secret);
        }
      });
    }
  }

  it("leave the rest of the address, and the name of the variable", async () => {
    expect((await fail("@params/missing")).message).toContain(
      "https://secrets.example/params/missing.json?v=***&token=${TEST_TOKEN}&key=***",
    );
    expect((await fail("@query/missing")).url).toBe("https://secrets.example/query/missing.json?token=${TEST_TOKEN}");
    expect((await fail("@path/missing")).message).toContain("https://secrets.example/${TEST_SEGMENT}/missing.json");
    expect((await fail("@user/missing")).url).toBe("https://***@secrets.example/user/missing.json");
  });

  it("are hidden in an address that was typed", () => {
    const { message } = new RegistryUnreachableError("https://secrets.example/a.json?token=typed", "no route");
    expect(message).toBe("No registry answers at https://secrets.example/a.json?token=***: no route.");
  });
});
