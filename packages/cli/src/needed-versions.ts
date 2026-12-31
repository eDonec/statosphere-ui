import packageJson from "../package.json" with { type: "json" };
import { NEEDED_STATOSPHERE } from "./registry/constants.ts";

const NEEDED: Record<string, string> = {
  statosphere: NEEDED_STATOSPHERE,
  "@statosphere/ui": packageJson.version,
  "@statosphere/ui-cli": packageJson.version,
};

export const withNeededVersion = (dependency: string) =>
  Object.hasOwn(NEEDED, dependency) ? `${dependency}@^${NEEDED[dependency]}` : dependency;
