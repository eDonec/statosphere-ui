import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { buildThemeForPreset, DEFAULT_CONFIG, getThemesForBaseColor, RADII } from "../../../../../packages/cli/src/preset/design-system";
import { decodePreset, encodePreset, isPresetCode, PRESET_THEMES } from "../../../../../packages/cli/src/preset/preset";
import { BASE_COLORS } from "@statosphere/ui/themes/base-colors";
import { FONT_DEFINITIONS } from "@statosphere/ui/themes/font-definitions";
import { STYLES } from "@statosphere/ui/themes/styles";
import { applyCommand, initCommand, promptOf } from "../command";
import { DEFAULT_CODE, readState, searchOf } from "../address";
import { changeOf } from "../change";
import { attributesOf, codeOf, DEFAULT_DESIGN, designOf, isAvailable, normalise, readDesign } from "../design";
import { titleOf } from "../names";
import { SHUFFLE_PRESETS } from "../shuffle-presets";
import { presetOf } from "../preset-input";
import { radii } from "../radii";
import { themeCss } from "../theme-css";
import { themeRules } from "../theme-rules";

const start = { design: DEFAULT_DESIGN, item: "preview-02", monorepo: false, rtl: false, pointer: false };

describe("DEFAULT_CODE", () => {
  test("decodes to the default of the CLI", () => {
    const decoded = decodePreset(DEFAULT_CODE)!;
    assert.equal(decoded.style, "rhea");
    for (const [part, value] of Object.entries(decoded)) assert.equal(value, DEFAULT_CONFIG[part as keyof typeof DEFAULT_CONFIG], part);
  });
});

describe("searchOf", () => {
  test("writes the design as a preset and no part of it alone", () => {
    const params = new URLSearchParams(searchOf({ ...start, design: { ...DEFAULT_DESIGN, style: "nova", theme: "blue" } }));
    assert.deepEqual([...params.keys()], ["preset"]);
    assert.equal(decodePreset(params.get("preset")!)!.theme, "blue");
  });

  test("keeps the template when an address with only a template gets its preset", () => {
    const state = readState("?template=site-monorepo&style=nova");
    const params = new URLSearchParams(searchOf(state));
    assert.equal(params.get("template"), "site-monorepo");
    assert.equal(decodePreset(params.get("preset")!)!.style, "nova");
    assert.equal(params.has("style"), false);
  });

  test("writes the choices that are no part of a design", () => {
    assert.equal(searchOf({ ...start, monorepo: true, rtl: true, pointer: true, item: "preview" }), "?item=preview&template=site-monorepo&rtl=true&pointer=true");
  });

  test("leaves out what is the default", () => assert.equal(searchOf(start), ""));

  test("is read back as it was written", () => {
    const state = { design: designOf(SHUFFLE_PRESETS[3]!)!, item: "button-example", monorepo: true, rtl: false, pointer: true };
    assert.deepEqual(readState(searchOf(state)), state);
  });
});

describe("readDesign", () => {
  test("prefers fontHeading and chartColor of the address to those of the preset", () => {
    const preset = encodePreset({ ...DEFAULT_DESIGN, chartColor: "blue" });
    const design = readDesign(new URLSearchParams(`preset=${preset}&fontHeading=playfair-display&chartColor=emerald`));
    assert.equal(design.fontHeading, "playfair-display");
    assert.equal(design.chartColor, "emerald");
  });

  test("takes both from the preset without them", () => {
    const design = readDesign(new URLSearchParams(`preset=${encodePreset({ ...DEFAULT_DESIGN, chartColor: "blue" })}`));
    assert.equal(design.fontHeading, "inherit");
    assert.equal(design.chartColor, "blue");
  });

  test("takes the parts one by one without a preset, and drops an unknown value", () => {
    const design = readDesign(new URLSearchParams("style=lyra&font=lora&radius=huge&chartColor=nothing"));
    assert.deepEqual(design, { ...DEFAULT_DESIGN, style: "lyra", font: "lora" });
  });

  test("falls back to the default for a code that is none", () => assert.deepEqual(readDesign(new URLSearchParams("preset=nova!")), DEFAULT_DESIGN));

  test("makes a design up for random", () => assert.ok(isPresetCode(codeOf(readDesign(new URLSearchParams("preset=random"))))));
});

describe("normalise", () => {
  test("a heading in the font of the body inherits it", () => assert.equal(normalise({ ...DEFAULT_DESIGN, font: "lora", fontHeading: "lora" }).fontHeading, "inherit"));
  test("a theme of another base colour becomes that of the chosen one", () => {
    const design = normalise({ ...DEFAULT_DESIGN, baseColor: "stone", theme: "zinc", chartColor: "zinc" });
    assert.equal(design.theme, "stone");
    assert.equal(design.chartColor, "stone");
  });
  test("a translucent menu has a subtle accent", () => assert.equal(normalise({ ...DEFAULT_DESIGN, menuColor: "inverted-translucent", menuAccent: "bold" }).menuAccent, "subtle"));
  test("the themes of a base colour are those of the CLI", () => {
    for (const { name } of BASE_COLORS) {
      const known = getThemesForBaseColor(name).map((theme) => theme.name);
      assert.deepEqual(PRESET_THEMES.filter((theme) => isAvailable(theme, name)).toSorted(), known.toSorted());
    }
  });
});

describe("changeOf", () => {
  const inverted = { ...DEFAULT_DESIGN, menuColor: "inverted-translucent" } as const;
  test("names a part", () => assert.deepEqual(changeOf("font", "lora", DEFAULT_DESIGN, "subtle"), { font: "lora" }));
  test("a colour keeps the surface", () => assert.deepEqual(changeOf("color", "default", inverted, "bold"), { menuColor: "default-translucent", menuAccent: "subtle" }));
  test("a solid surface brings the last accent back", () => assert.deepEqual(changeOf("surface", "solid", inverted, "bold"), { menuColor: "inverted", menuAccent: "bold" }));
  test("a translucent surface makes the accent subtle", () =>
    assert.deepEqual(changeOf("surface", "translucent", { ...DEFAULT_DESIGN, menuAccent: "bold" }, "bold"), { menuColor: "default-translucent", menuAccent: "subtle" }));
});

describe("the frame", () => {
  test("a square style has no radius, and rhea none that is large", () => {
    assert.equal(attributesOf({ ...DEFAULT_DESIGN, style: "lyra", radius: "large" })["data-radius"], "none");
    assert.equal(attributesOf({ ...DEFAULT_DESIGN, style: "sera" })["data-radius"], "none");
    assert.equal(attributesOf({ ...DEFAULT_DESIGN, radius: "large" })["data-radius"], "default");
    assert.equal(attributesOf({ ...DEFAULT_DESIGN, style: "nova", radius: "large" })["data-radius"], "large");
  });

  test("the radii are those of the CLI", () => assert.deepEqual(radii, Object.fromEntries(RADII.filter(({ value }) => value).map(({ name, value }) => [name, value]))));

  test("every font and theme has its rule", () => {
    const rules = themeRules();
    for (const { name } of FONT_DEFINITIONS) assert.match(rules, new RegExp(`data-font=${name}\\]`));
    for (const theme of getThemesForBaseColor("neutral")) assert.match(rules, new RegExp(`data-chart=${theme.name}\\]`));
  });

  test("a name is written as its title", () => {
    for (const { name, title } of [...FONT_DEFINITIONS, ...STYLES]) assert.equal(titleOf(name), title);
  });

  test("every preset of the shuffle is one", () => {
    assert.equal(new Set(SHUFFLE_PRESETS).size, 25);
    for (const code of SHUFFLE_PRESETS) assert.ok(designOf(code), code);
  });
});

describe("the code", () => {
  test("the theme is the one the CLI writes", () => {
    for (const code of SHUFFLE_PRESETS) {
      const design = designOf(code)!;
      const radius = design.style === "lyra" || design.style === "sera" ? "none" : design.radius;
      const { cssVars } = buildThemeForPreset({ ...DEFAULT_CONFIG, ...design, radius });
      const block = (selector: string, values: Record<string, string> | undefined) => `${selector} {\n${Object.entries(values ?? {}).map(([name, value]) => `  --${name}: ${value};`).join("\n")}\n}`;
      assert.equal(themeCss(design), `${block(":root", cssVars?.light)}\n\n${block(".dark", cssVars?.dark)}`, code);
    }
  });

  test("the command makes a new project of the design", () => {
    assert.equal(initCommand("b0", { monorepo: false, rtl: false, pointer: false }), "npx @statosphere/ui-cli@latest init --preset b0 --template site");
    assert.equal(initCommand("b0", { monorepo: true, rtl: true, pointer: true }), "npx @statosphere/ui-cli@latest init --preset b0 --template site --monorepo --rtl --pointer");
  });

  test("the command changes a project, or a part of it", () => {
    assert.equal(applyCommand("b0", "full"), "npx @statosphere/ui-cli@latest apply --preset b0");
    assert.equal(applyCommand("b0", "font"), "npx @statosphere/ui-cli@latest apply --preset b0 --only font");
  });

  test("the prompt names the skill and the command", () => {
    const text = promptOf("npx it", true);
    assert.match(text, /npx skills add eDonec\/statosphere-ui/);
    assert.match(text, /StatoSphere monorepo using the following command:\n\nnpx it$/);
  });
});

describe("presetOf", () => {
  test("reads a code, alone or as the option of the command", () => {
    assert.equal(presetOf("b2D0wqNxT"), "b2D0wqNxT");
    assert.equal(presetOf("  --preset b2D0wqNxT "), "b2D0wqNxT");
    assert.equal(presetOf("--PRESET   b2D0wqNxT"), "b2D0wqNxT");
  });
  test("refuses what is no code", () => {
    for (const text of ["", "--preset", "nova", "--preset not a code", "https://ui.shadcn.com"]) assert.equal(presetOf(text), null, text);
  });
});
