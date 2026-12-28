import type { RegistryItemFile } from "../../src/schema/schema.ts";

export type FileType = RegistryItemFile["type"];

const PROVIDED = new Set(["statosphere"]);

export const mergeableDependencies = (name: string) => !PROVIDED.has(name);
