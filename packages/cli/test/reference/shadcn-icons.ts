import { vi } from "vitest";

vi.mock("../../src/icons/libraries.ts", () => import("./icon-libraries.ts"));
