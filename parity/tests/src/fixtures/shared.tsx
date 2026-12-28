import { createDescribe } from "@mui/internal-test-utils";
import { it } from "vitest";

const suite = {
  one: (options: { role?: string }) => {
    it("runs one", () => {});
    if (options.role) it(`has the ${options.role} role`, () => {});
  },
  two: () => {
    it("runs two", () => {});
  },
};

function describeSuiteFn(_element: unknown, getOptions: () => { role?: string; skip?: string[] }) {
  const { skip = [], ...options } = getOptions();
  const names = Object.keys(suite).filter((name) => skip.indexOf(name) === -1) as (keyof typeof suite)[];
  names.forEach((name) => {
    const register = suite[name];
    register(options);
  });
}

export const describeSuite = createDescribe("Shared suite", describeSuiteFn);
export const sizes = ["small", "large"] as const;
