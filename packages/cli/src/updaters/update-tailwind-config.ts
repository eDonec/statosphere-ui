import { promises as fs } from "node:fs";
import path from "node:path";
import objectToString from "stringify-object";
import { addElement, insertElement, removeElement } from "../codemod/array-literals.ts";
import { replaceWithText, type SkipReason, SyntaxErrorInsertedError } from "../codemod/edits.ts";
import {
  addPropertyAssignment,
  getProperty,
  getPropertyName,
  insertPropertyAssignment,
  insertSpreadAssignment,
  isPropertyAssignment,
  removeProperty,
} from "../codemod/object-literals.ts";
import {
  addsSyntaxErrors,
  countSyntaxErrors,
  countSyntaxErrorsExceptSkippedCommas,
  findNodeAt,
  getText,
  type ParseOptions,
  parseModule,
} from "../codemod/parse.ts";
import { types as t } from "../codemod/types.ts";
import deepmerge from "../deepmerge.ts";
import type { Config } from "../get-config.ts";
import type { TailwindVersion } from "../get-project-info.ts";
import { highlighter } from "../highlighter.ts";
import { logger } from "../logger.ts";
import { relativePath } from "../relative-path.ts";
import type { registryItemTailwindSchema } from "../schema/schema.ts";
import type { z } from "../schema/z.ts";
import { spinner } from "../spinner.ts";

export { buildTailwindThemeColorsFromCssVars } from "../tailwind-theme-colors.ts";

type TailwindConfig = { [key: string]: any; [key: number]: any };

export type UpdaterTailwindConfig = Omit<TailwindConfig, "plugins"> & {
  plugins?: string[];
};

export async function updateTailwindConfig(
  tailwindConfig: z.infer<typeof registryItemTailwindSchema>["config"] | undefined,
  config: Config,
  options: {
    silent?: boolean;
    tailwindVersion?: TailwindVersion;
    workspaceRoot?: string;
  },
) {
  if (!tailwindConfig) {
    return;
  }

  options = {
    silent: false,
    tailwindVersion: "v3",
    ...options,
  };

  if (options.tailwindVersion === "v4") {
    return;
  }

  const tailwindFileRelativePath = relativePath(
    options.workspaceRoot ?? config.resolvedPaths.cwd,
    config.resolvedPaths.tailwindConfig,
  );
  const tailwindSpinner = spinner(`Updating ${highlighter.info(tailwindFileRelativePath)}`, {
    silent: options.silent,
  }).start();

  try {
    const skipReason = await updateTailwindConfigFile(tailwindConfig, config);
    if (!skipReason) {
      tailwindSpinner?.succeed();
      return;
    }

    tailwindSpinner?.stop();
    const warning = getSkippedConfigWarning(tailwindFileRelativePath, skipReason, tailwindConfig);
    if (!options.silent) {
      logger.warn(warning);
    }
    return warning;
  } catch (error) {
    tailwindSpinner?.fail(`Failed to update ${highlighter.info(tailwindFileRelativePath)}.`);
    throw error;
  }
}

class UnparsableConfigError extends Error {
  constructor() {
    super("Could not parse the tailwind config.");
  }
}

async function updateTailwindConfigFile(
  tailwindConfig: UpdaterTailwindConfig,
  config: Config,
): Promise<SkipReason | undefined> {
  const raw = await fs.readFile(config.resolvedPaths.tailwindConfig, "utf8");

  let output: string;
  try {
    output = await transformTailwindConfig(raw, tailwindConfig, config);
  } catch (error) {
    if (error instanceof UnparsableConfigError) {
      return "unparsable";
    }
    if (error instanceof SyntaxErrorInsertedError) {
      return "syntax-error-inserted";
    }
    throw error;
  }

  if (addsSyntaxErrors(raw, output, getParseOptions(config))) {
    return "syntax-error-inserted";
  }

  await fs.writeFile(config.resolvedPaths.tailwindConfig, output, "utf8");
}

function getSkippedConfigWarning(file: string, skipReason: SkipReason, tailwindConfig: UpdaterTailwindConfig) {
  const problem = skipReason === "unparsable" ? "could not parse it" : "updating it would leave it with a syntax error";

  return `Skipped ${file}: ${problem}. Add ${describeAdditions(tailwindConfig)} to it manually.`;
}

function describeAdditions(tailwindConfig: UpdaterTailwindConfig) {
  const additions = ["darkMode"];

  for (const plugin of tailwindConfig.plugins ?? []) {
    const moduleName = /require\((["'])([^"']+)\1\)/.exec(plugin)?.[2];
    additions.push(`the ${moduleName ?? plugin} plugin`);
  }

  for (const [key, value] of Object.entries(tailwindConfig.theme ?? {})) {
    if (key === "extend" && value && typeof value === "object") {
      additions.push(...Object.keys(value).map((name) => `theme.extend.${name}`));
    } else {
      additions.push(`theme.${key}`);
    }
  }

  return additions.length > 1
    ? `${additions.slice(0, -1).join(", ")} and ${additions[additions.length - 1]}`
    : additions[0];
}

export async function transformTailwindConfig(input: string, tailwindConfig: UpdaterTailwindConfig, config: Config) {
  const options = getParseOptions(config);
  let code = input.charCodeAt(0) === 0xfeff ? input.slice(1) : input;

  if (countSyntaxErrors(code, options) === Infinity) {
    throw new UnparsableConfigError();
  }

  const configObject = findConfigObject(code, options);

  if (!configObject) {
    return input;
  }

  const configStart = configObject.start!;
  const quoteChar = getQuoteChar(code, configObject);

  code = addTailwindConfigDarkMode(code, configStart, quoteChar, options);

  tailwindConfig.plugins?.forEach((plugin) => {
    code = addTailwindConfigPlugin(code, configStart, plugin, options);
  });

  if (tailwindConfig.theme) {
    code = addTailwindConfigTheme(code, configStart, tailwindConfig.theme, options);
  }

  return code;
}

function getParseOptions(config: Config): ParseOptions {
  const resolvedPath = config.resolvedPaths?.tailwindConfig || "tailwind.config.ts";
  return { jsx: path.extname(resolvedPath) !== ".ts" };
}

function findConfigObject(code: string, options: ParseOptions) {
  const objects: t.ObjectExpression[] = [];
  t.traverseFast(parseModule(code, options), (node) => {
    if (node.type === "ObjectExpression") {
      objects.push(node);
    }
  });

  return objects
    .sort((a, b) => a.start! - b.start!)
    .find((object) =>
      object.properties.some(
        (property) => isPropertyAssignment(property) && getPropertyName(code, property) === "content",
      ),
    );
}

function getQuoteChar(code: string, configObject: t.ObjectExpression) {
  let firstString: t.StringLiteral | t.DirectiveLiteral | undefined;
  t.traverseFast(configObject, (node) => {
    if (
      (node.type === "StringLiteral" || node.type === "DirectiveLiteral") &&
      (!firstString || node.start! < firstString.start!)
    ) {
      firstString = node;
    }
  });

  return firstString && code[firstString.start!] === "'" ? "'" : '"';
}

function addTailwindConfigDarkMode(code: string, configStart: number, quoteChar: string, options: ParseOptions) {
  const configObject = getObjectAt(code, configStart, options);
  const existingProperty = getProperty(code, configObject, "darkMode");
  const newValue = `${quoteChar}class${quoteChar}`;

  if (!existingProperty) {
    return insertPropertyAssignment(code, configObject, 0, "darkMode", `[${newValue}]`, options);
  }

  if (!isPropertyAssignment(existingProperty)) {
    return code;
  }

  const initializer = existingProperty.value;

  if (initializer.type === "StringLiteral") {
    return replaceWithText(code, initializer, `[${getText(code, initializer)}, ${newValue}]`, options);
  }

  if (initializer.type === "ArrayExpression") {
    if (getElementTexts(code, initializer).includes(newValue)) {
      return code;
    }
    return addElement(code, initializer, newValue, options);
  }

  return code;
}

function addTailwindConfigPlugin(code: string, configStart: number, plugin: string, options: ParseOptions) {
  const configObject = getObjectAt(code, configStart, options);
  const existingPlugins = getProperty(code, configObject, "plugins");

  if (!existingPlugins) {
    return addPropertyAssignment(code, configObject, "plugins", `[${plugin}]`, options);
  }

  if (isPropertyAssignment(existingPlugins) && existingPlugins.value.type === "ArrayExpression") {
    if (
      getElementTexts(code, existingPlugins.value)
        .map((text) => text.replace(/["']/g, ""))
        .includes(plugin.replace(/["']/g, ""))
    ) {
      return code;
    }
    return addElement(code, existingPlugins.value, plugin, options);
  }

  return code;
}

function addTailwindConfigTheme(
  code: string,
  configStart: number,
  theme: UpdaterTailwindConfig["theme"],
  options: ParseOptions,
) {
  const configObject = getObjectAt(code, configStart, options);
  if (!getProperty(code, configObject, "theme")) {
    code = addPropertyAssignment(code, configObject, "theme", "{}", options);
  }

  code = nestSpreadProperties(code, getObjectAt(code, configStart, options), options);

  const themeProperty = getProperty(code, getObjectAt(code, configStart, options), "theme")!;
  if (!isPropertyAssignment(themeProperty)) {
    const kindName = getSyntaxKindName(themeProperty);
    throw new Error(`Expected the node to be of kind PropertyAssignment, but it was ${kindName}.`);
  }

  const themeInitializer = themeProperty.value;
  if (themeInitializer.type === "ObjectExpression") {
    const themeObject = parseObjectLiteral(getText(code, themeInitializer), options);
    const result = deepmerge(themeObject, theme, {
      arrayMerge: (_dst, src) => src,
    });
    const resultString = objectToString(result)
      .replace(/'\.\.\.(.*)'/g, "...$1")
      .replace(/'"/g, "'")
      .replace(/"'/g, "'")
      .replace(/'\[/g, "[")
      .replace(/\]'/g, "]")
      .replace(/'\\'/g, "'")
      .replace(/\\'/g, "'")
      .replace(/\\''/g, "'")
      .replace(/''/g, "'");
    code = replaceWithText(code, themeInitializer, resultString, options);
  }

  return unnestSpreadProperties(code, getObjectAt(code, configStart, options), options);
}

function getSyntaxKindName(member: t.ObjectProperty | t.ObjectMethod) {
  if (member.type === "ObjectProperty") {
    return "ShorthandPropertyAssignment";
  }
  if (member.kind === "get") {
    return "GetAccessor";
  }
  if (member.kind === "set") {
    return "SetAccessor";
  }
  return "MethodDeclaration";
}

function getObjectAt(code: string, start: number, options: ParseOptions) {
  return findNodeAt(code, start, t.isObjectExpression, options)!;
}

function getArrayAt(code: string, start: number, options: ParseOptions) {
  return findNodeAt(code, start, t.isArrayExpression, options)!;
}

function getElementTexts(code: string, array: t.ArrayExpression) {
  return array.elements.map((element) => (element ? getText(code, element) : ""));
}

export function nestSpreadProperties(code: string, object: t.ObjectExpression, options: ParseOptions): string {
  return editEachMember(code, object, getObjectAt, options, (code, object, i) => {
    const property = object.properties[i];

    if (property.type === "SpreadElement") {
      const spreadText = getText(code, property.argument);

      code = insertPropertyAssignment(
        code,
        object,
        i,
        `"___${spreadText.replace(/^\.\.\./, "")}"`,
        `"...${spreadText.replace(/^\.\.\./, "")}"`,
        options,
      );

      const updatedObject = getObjectAt(code, object.start!, options);
      return removeProperty(code, updatedObject, updatedObject.properties[i + 1], options);
    }

    if (isPropertyAssignment(property)) {
      if (property.value.type === "ObjectExpression") {
        return nestSpreadProperties(code, property.value, options);
      }
      if (property.value.type === "ArrayExpression") {
        return nestSpreadElements(code, property.value, options);
      }
    }

    return code;
  });
}

export function nestSpreadElements(code: string, array: t.ArrayExpression, options: ParseOptions): string {
  return editEachMember(code, array, getArrayAt, options, (code, array, j) => {
    const element = array.elements[j];

    if (element?.type === "ObjectExpression") {
      return nestSpreadProperties(code, element, options);
    }
    if (element?.type === "ArrayExpression") {
      return nestSpreadElements(code, element, options);
    }
    if (element?.type === "SpreadElement") {
      const spreadText = getText(code, element);
      code = removeElement(code, array, j, options);
      return insertElement(code, getArrayAt(code, array.start!, options), j, `"${spreadText}"`, options);
    }

    return code;
  });
}

export function unnestSpreadProperties(code: string, object: t.ObjectExpression, options: ParseOptions): string {
  return editEachMember(code, object, getObjectAt, options, (code, object, i) => {
    const property = object.properties[i];
    if (!isPropertyAssignment(property)) {
      return code;
    }

    const initializer = property.value;
    if (initializer.type === "StringLiteral") {
      const value = initializer.value;
      if (!value.startsWith("...")) {
        return code;
      }

      code = insertSpreadAssignment(code, object, i, value.slice(3), options);
      const updatedObject = getObjectAt(code, object.start!, options);
      return removeProperty(code, updatedObject, updatedObject.properties[i + 1], options);
    }
    if (initializer.type === "ObjectExpression") {
      return unnestSpreadProperties(code, initializer, options);
    }
    if (initializer.type === "ArrayExpression") {
      return unnestSpreadElements(code, initializer, options);
    }

    return code;
  });
}

export function unnestSpreadElements(code: string, array: t.ArrayExpression, options: ParseOptions): string {
  return editEachMember(code, array, getArrayAt, options, (code, array, j) => {
    const element = array.elements[j];

    if (element?.type === "ObjectExpression") {
      return unnestSpreadProperties(code, element, options);
    }
    if (element?.type === "ArrayExpression") {
      return unnestSpreadElements(code, element, options);
    }
    if (element?.type === "StringLiteral") {
      const spreadText = getText(code, element);
      const spreadTest = /(?:^['"])(\.\.\..*)(?:['"]$)/g;
      if (spreadTest.test(spreadText)) {
        code = removeElement(code, array, j, options);
        return insertElement(
          code,
          getArrayAt(code, array.start!, options),
          j,
          spreadText.replace(spreadTest, "$1"),
          options,
        );
      }
    }

    return code;
  });
}

function editEachMember<T extends t.ObjectExpression | t.ArrayExpression>(
  code: string,
  container: T,
  findAt: (code: string, start: number, options: ParseOptions) => T,
  options: ParseOptions,
  edit: (code: string, container: T, index: number) => string,
) {
  const memberCount = container.type === "ObjectExpression" ? container.properties.length : container.elements.length;

  for (let index = 0; index < memberCount; index++) {
    const editedCode = edit(code, container, index);
    if (editedCode !== code) {
      code = editedCode;
      container = findAt(code, container.start!, options);
    }
  }

  return code;
}

type ThemeValue = string | number | boolean | null | ThemeValue[] | { [key: string]: ThemeValue };

function parseObjectLiteral(objectLiteralString: string, options: ParseOptions) {
  const code = `const theme = ${objectLiteralString}`;
  const typeScriptOptions = { jsx: false };
  const typeScriptErrors = countSyntaxErrorsExceptSkippedCommas(code, typeScriptOptions);
  if (typeScriptErrors === Infinity || typeScriptErrors > countSyntaxErrorsExceptSkippedCommas(code, options)) {
    throw new UnparsableConfigError();
  }

  const [statement] = parseModule(code, typeScriptOptions).program.body;
  const initializer = statement?.type === "VariableDeclaration" ? statement.declarations[0]?.init : undefined;

  if (initializer?.type !== "ObjectExpression") {
    throw new Error("Invalid input: not an object literal");
  }

  return parseObjectLiteralExpression(code, initializer);
}

function parseObjectLiteralExpression(code: string, node: t.ObjectExpression) {
  const result: { [key: string]: ThemeValue } = {};
  for (const property of node.properties) {
    if (isPropertyAssignment(property)) {
      const name = getPropertyName(code, property)!.replace(/'/g, "");
      result[name] = parseValue(code, property.value);
    }
  }
  return result;
}

function parseValue(code: string, node: t.Node | null): ThemeValue {
  if (!node) {
    return "";
  }

  switch (node.type) {
    case "StringLiteral":
      return getText(code, node);
    case "NumericLiteral":
      return Number(getText(code, node));
    case "BooleanLiteral":
      return node.value;
    case "NullLiteral":
      return null;
    case "ArrayExpression":
      return node.elements.map((element) => parseValue(code, element));
    case "ObjectExpression":
      return parseObjectLiteralExpression(code, node);
    default:
      return getText(code, node);
  }
}
