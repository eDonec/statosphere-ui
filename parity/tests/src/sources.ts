import { join } from "node:path";
import type { Alias } from "./collect.ts";

export type Standing = { excluded: string };

export interface Rule {
  files: RegExp;
  cases?: RegExp;
  component: string;
  standing?: Standing;
}

export interface Source {
  folder: string;
  strip?: string;
  tests: RegExp;
  leftOut?: { files: RegExp; reason: string }[];
  alias?: (root: string) => Alias;
  rules: Rule[];
}

const unused = (what: string): Standing => ({
  excluded: `shadcn has no component made of ${what}, and none of its components passes an option on to it.`,
});

const under = (path: string) => new RegExp(`^${path}/`);

const baseUi = (folder: string, component = folder, standing?: Standing): Rule => ({
  files: under(`packages/react/src/${folder}`),
  component,
  standing,
});

export const sources: Record<string, Source> = {
  ui: {
    folder: "ui",
    tests: /\.(?:test|spec)\.tsx?$/,
    leftOut: [{ files: /^packages\/(?:helpers|react)\//, reason: "docs/exclusions/chat.md" }],
    alias: (root) => (specifier, from) => {
      if (!specifier.startsWith("@/")) return undefined;
      const workspace = /^((?:packages|apps)\/[^/]+)\//.exec(from.slice(root.length + 1).replaceAll("\\", "/"))?.[1];
      return workspace ? join(root, workspace, specifier.slice(2)) : undefined;
    },
    rules: [
      {
        files: /^apps\/v4\/(?:lib\/registry-health|app\/r\/registries\.json)\//,
        component: "directory",
        standing: { excluded: "The registry directory of the website is left out of the port: docs/plan.md." },
      },
      { files: /^apps\/v4\/registry\/calendar/, component: "calendar" },
      { files: /^apps\/v4\//, component: "create" },
      { files: /^packages\/registry\//, component: "registry" },
      { files: /^packages\//, component: "cli" },
    ],
  },
  "base-ui": {
    folder: "libs/base-ui",
    strip: "packages/react/src/",
    tests: /\.(?:test|spec)\.tsx?$/,
    alias: (root) => (specifier) =>
      specifier === "#test-utils" ? join(root, "packages/react/test/index.ts") : undefined,
    rules: [
      { files: /^docs\//, component: "none", standing: { excluded: "Tests the tools of the Base UI website, which is not ported." } },
      { files: /^test\/regressions\//, component: "none", standing: { excluded: "Takes pictures of the Base UI website, which is not ported." } },
      { files: /^test\/e2e\//, cases: /<Field \/>/, component: "none", standing: unused("Base UI's Field") },
      { files: /^test\/e2e\//, cases: /<Radio \/>/, component: "radio-group" },
      { files: /^test\/e2e\//, cases: /<Slider \/>/, component: "slider" },
      { files: /^test\/e2e\//, cases: /<Menu \/>/, component: "dropdown-menu" },
      { files: /^test\/e2e\//, cases: /<NavigationMenu \/>/, component: "navigation-menu" },
      baseUi("autocomplete", "none", unused("Base UI's Autocomplete")),
      baseUi("checkbox-group", "none", unused("Base UI's CheckboxGroup")),
      baseUi("csp-provider", "none", unused("Base UI's CSPProvider")),
      baseUi("field", "none", unused("Base UI's Field: its own Field is plain markup")),
      baseUi("fieldset", "none", unused("Base UI's Fieldset: its own FieldSet is plain markup")),
      baseUi("form", "none", unused("Base UI's Form")),
      baseUi("meter", "none", unused("Base UI's Meter")),
      baseUi("number-field", "none", unused("Base UI's NumberField")),
      baseUi("otp-field", "none", unused("Base UI's OTPField: InputOTP is made of input-otp, whose tests are listed")),
      baseUi("toolbar", "none", unused("Base UI's Toolbar")),
      baseUi("unstable-use-media-query", "none", unused("Base UI's useMediaQuery")),
      { files: /^packages\/react\/src\/internals\/temporal/, component: "none", standing: unused("Base UI's temporal adapters") },
      baseUi("direction-provider", "direction"),
      baseUi("menu", "dropdown-menu"),
      baseUi("preview-card", "hover-card"),
      baseUi("radio", "radio-group"),
      baseUi("use-render", "composition"),
      baseUi("merge-props", "composition"),
      baseUi("floating-ui-react", "overlays"),
      { files: /^packages\/react\/src\/utils\/popups\//, component: "overlays" },
      { files: /^packages\/react\/src\/utils\/useSwipeDismiss/, component: "drawer" },
      { files: /^packages\/react\/src\/utils\/(?:scrollEdges|getPseudoElementBounds)/, component: "overlays" },
      { files: /^packages\/react\/src\/(?:utils|internals)\//, component: "shared" },
      { files: /^packages\/react\/src\/index\.test/, component: "shared" },
      { files: /^packages\/(?:react\/test|utils)\//, component: "shared" },
      { files: /^test\//, component: "shared" },
    ],
  },
  cmdk: { folder: "libs/cmdk", tests: /^test\/[^/]+\.test\.tsx?$/, rules: [{ files: /./, component: "command" }] },
  sonner: { folder: "libs/sonner", tests: /\.spec\.ts$/, rules: [{ files: /./, component: "sonner" }] },
  vaul: { folder: "libs/vaul", tests: /^test\/tests\/.*\.spec\.ts$/, rules: [{ files: /./, component: "drawer" }] },
  "input-otp": {
    folder: "libs/input-otp",
    strip: "apps/playground/src/tests/",
    tests: /\.(?:test|spec)\.tsx?$/,
    rules: [{ files: /./, component: "input-otp" }],
  },
  resizable: { folder: "libs/resizable", tests: /\.(?:test|spec)\.tsx?$/, rules: [{ files: /./, component: "resizable" }] },
  embla: {
    folder: "libs/embla",
    strip: "packages/",
    tests: /\/__tests__\/[^/]+\.tsx?$/,
    rules: [{ files: /./, component: "carousel" }],
  },
  "day-picker": { folder: "libs/day-picker", tests: /\.(?:test|spec)\.tsx?$/, rules: [{ files: /./, component: "calendar" }] },
  "dnd-kit": {
    folder: "libs/dnd-kit",
    tests: /\.test\.tsx?$|^cypress\/integration\/.*_spec\.ts$/,
    rules: [{ files: /./, component: "sortable" }],
  },
  recharts: {
    folder: "libs/recharts",
    tests: /\.(?:test|spec|spec-vr)\.tsx?$/,
    rules: [
      { files: /(?:^test\/polar\/.*|^test\/chart\/(?:Pie|Radar|RadialBar)Chart|\/(?:pie|radar|radialBar)Selectors|\/Sector|\/PolarUtils|\/getRadialCursorPoints)\.spec\.tsx?$|^test-vr\/tests\/(?:RadialBarChart|www\/(?:Pie|Radar)ChartApiExamples)\./, component: "chart" },
      { files: /\/(?:ActiveIndex|axisSelectors|DefaultZIndexes)\./, cases: /./, component: "chart", standing: { excluded: "Charts are not part of this port (owner, 2026-12-29)" } },
      { files: /./, component: "chart", standing: { excluded: "Charts are not part of this port (owner, 2026-12-29)" } },
    ],
  },
};

export function ruleOf(source: Source, file: string, name = ""): Rule {
  const rule = source.rules.find((candidate) => candidate.files.test(file) && (candidate.cases?.test(name) ?? true));
  if (rule) return rule;
  const folder = /^packages\/react\/src\/([^/]+)\//.exec(file)?.[1];
  if (folder) return { files: /./, component: folder };
  throw new Error(`No rule of parity/tests/src/sources.ts says which component ${file} belongs to.`);
}
