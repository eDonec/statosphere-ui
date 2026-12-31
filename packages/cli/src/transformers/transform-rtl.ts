import { applyEdits, type TextEdit } from "../codemod/edits.ts";
import { getReplacementText } from "../codemod/indentation.ts";
import { getPropertyName, isPropertyAssignment } from "../codemod/object-literals.ts";
import { getDescendants, getText, isCallExpression, parseTransformInput } from "../codemod/parse.ts";
import { StringLiterals } from "../codemod/string-literals.ts";
import { types as t } from "../codemod/types.ts";
import type { Transformer } from "./index.ts";
import { transformSourceText } from "./source-text.ts";

import { splitClassName } from "./transform-css-vars.ts";
import { getArgumentStrings, getClassNameStrings } from "./transform-tw-prefix.ts";

const RTL_MAPPINGS: [string, string][] = [
  ["-ml-", "-ms-"],
  ["-mr-", "-me-"],
  ["ml-", "ms-"],
  ["mr-", "me-"],
  ["pl-", "ps-"],
  ["pr-", "pe-"],
  ["-left-", "-start-"],
  ["-right-", "-end-"],
  ["left-", "start-"],
  ["right-", "end-"],
  ["inset-l-", "inset-inline-start-"],
  ["inset-r-", "inset-inline-end-"],
  ["rounded-tl-", "rounded-ss-"],
  ["rounded-tr-", "rounded-se-"],
  ["rounded-bl-", "rounded-es-"],
  ["rounded-br-", "rounded-ee-"],
  ["rounded-l-", "rounded-s-"],
  ["rounded-r-", "rounded-e-"],
  ["border-l-", "border-s-"],
  ["border-r-", "border-e-"],
  ["border-l", "border-s"],
  ["border-r", "border-e"],
  ["text-left", "text-start"],
  ["text-right", "text-end"],
  ["scroll-ml-", "scroll-ms-"],
  ["scroll-mr-", "scroll-me-"],
  ["scroll-pl-", "scroll-ps-"],
  ["scroll-pr-", "scroll-pe-"],
  ["float-left", "float-start"],
  ["float-right", "float-end"],
  ["clear-left", "clear-start"],
  ["clear-right", "clear-end"],
  ["origin-top-left", "origin-top-start"],
  ["origin-top-right", "origin-top-end"],
  ["origin-bottom-left", "origin-bottom-start"],
  ["origin-bottom-right", "origin-bottom-end"],
  ["origin-left", "origin-start"],
  ["origin-right", "origin-end"],
];

const RTL_TRANSLATE_X_MAPPINGS: [string, string][] = [
  ["-translate-x-", "translate-x-"],
  ["translate-x-", "-translate-x-"],
];

const RTL_REVERSE_MAPPINGS: [string, string][] = [
  ["space-x-", "space-x-reverse"],
  ["divide-x-", "divide-x-reverse"],
];

const RTL_SWAP_MAPPINGS: [string, string][] = [
  ["cursor-w-resize", "cursor-e-resize"],
  ["cursor-e-resize", "cursor-w-resize"],
];

const RTL_LOGICAL_SIDE_SLIDE_MAPPINGS: [string, string, string][] = [
  ["data-[side=inline-start]", "slide-in-from-right", "slide-in-from-end"],
  ["data-[side=inline-start]", "slide-out-to-right", "slide-out-to-end"],
  ["data-[side=inline-end]", "slide-in-from-left", "slide-in-from-start"],
  ["data-[side=inline-end]", "slide-out-to-left", "slide-out-to-start"],
];

const RTL_FLIP_MARKER = "cn-rtl-flip";

const RTL_SIDE_PROP_COMPONENTS = ["ContextMenuContent", "ContextMenuSubContent", "DropdownMenuSubContent"];

const RTL_SIDE_PROP_MAPPINGS: Record<string, string> = {
  right: "inline-end",
  left: "inline-start",
};

const RTL_SIDE_PROP_MAPPINGS_UI_SDK: Record<string, string> = {
  right: "end",
  left: "start",
};

function getSideMappings(style?: string) {
  return style?.startsWith("ui-sdk-") ? RTL_SIDE_PROP_MAPPINGS_UI_SDK : RTL_SIDE_PROP_MAPPINGS;
}

const PHYSICAL_SWIPE = /data-\[swipe-direction=(?:left|right)\]/;
const POSITIONING_PREFIXES = ["-left-", "-right-", "left-", "right-"];

export const transformRtl: Transformer = (code, { config }) =>
  config.rtl ? applyRtl(code, getSideMappings(config.style)) : code;

export async function transformDirection(source: string, rtl: boolean, options: { style?: string } = {}) {
  if (!rtl) {
    return source;
  }

  const sideMappings = getSideMappings(options.style);
  return transformSourceText(source, (code) => applyRtl(code, sideMappings));
}

function stripQuotes(str: string) {
  return str.replace(/^["']|["']$/g, "");
}

export function applyRtlMapping(input: string) {
  const isMeasuredFromLeft = input.includes("var(--arrow-x");
  return input
    .split(" ")
    .flatMap((className) => {
      if (className.startsWith("rtl:") || className.startsWith("ltr:")) {
        return [className];
      }

      if (className === RTL_FLIP_MARKER) {
        return ["rtl:rotate-180"];
      }
      const [variant, value, modifier] = splitClassName(className);

      if (!value || (variant && PHYSICAL_SWIPE.test(variant))) {
        return [className];
      }

      for (const [physical, rtlPhysical] of RTL_TRANSLATE_X_MAPPINGS) {
        if (value.startsWith(physical)) {
          const rtlValue = value.replace(physical, rtlPhysical);
          const rtlClass = variant
            ? `rtl:${variant}:${rtlValue}${modifier ? `/${modifier}` : ""}`
            : `rtl:${rtlValue}${modifier ? `/${modifier}` : ""}`;
          return [className, rtlClass];
        }
      }

      for (const [prefix, reverseClass] of RTL_REVERSE_MAPPINGS) {
        if (value.startsWith(prefix)) {
          const rtlClass = variant ? `rtl:${variant}:${reverseClass}` : `rtl:${reverseClass}`;
          return [className, rtlClass];
        }
      }

      for (const [physical, swapped] of RTL_SWAP_MAPPINGS) {
        if (value === physical) {
          const rtlClass = variant ? `rtl:${variant}:${swapped}` : `rtl:${swapped}`;
          return [className, rtlClass];
        }
      }

      for (const [variantPattern, physical, logical] of RTL_LOGICAL_SIDE_SLIDE_MAPPINGS) {
        if (variant?.includes(variantPattern) && value.startsWith(physical)) {
          const mappedValue = value.replace(physical, logical);
          const result = modifier ? `${variant}:${mappedValue}/${modifier}` : `${variant}:${mappedValue}`;
          return [result];
        }
      }

      const isPhysicalSideVariant = variant?.includes("data-[side=left]") || variant?.includes("data-[side=right]");

      let mappedValue = value;
      for (const [physical, logical] of RTL_MAPPINGS) {
        if ((isPhysicalSideVariant || isMeasuredFromLeft) && POSITIONING_PREFIXES.some((p) => physical.startsWith(p))) {
          continue;
        }

        if (value.startsWith(physical)) {
          if (!physical.endsWith("-") && value !== physical) {
            continue;
          }
          mappedValue = value.replace(physical, logical);
          break;
        }
      }

      let result: string;
      if (variant) {
        result = modifier ? `${variant}:${mappedValue}/${modifier}` : `${variant}:${mappedValue}`;
      } else {
        result = modifier ? `${mappedValue}/${modifier}` : mappedValue;
      }

      return [result];
    })
    .join(" ");
}

function applyRtl(code: string, sideMappings: Record<string, string> = RTL_SIDE_PROP_MAPPINGS) {
  const file = parseTransformInput(code);
  if (!file) {
    return code;
  }

  const literals = new StringLiterals(code, file);
  for (const literal of [...getClassNameStrings(code, file), ...getMergePropsStrings(code, file)]) {
    literals.setValue(literal, applyRtlMapping(literals.getValue(literal)));
  }

  const sideEdits = [...getSideProps(code, file), ...getSideDefaults(code, file)].flatMap((literal) =>
    getSideEdit(code, literal, sideMappings),
  );

  return applyEdits(code, [...literals.getEdits(), ...sideEdits]);
}

function getMergePropsStrings(code: string, file: t.File) {
  return getDescendants(file, isCallExpression).flatMap((call) => {
    const [options] = call.arguments;
    if (getText(code, call.callee) !== "mergeProps" || options?.type !== "ObjectExpression") {
      return [];
    }

    const className = options.properties
      .filter(isPropertyAssignment)
      .find((property) => getPropertyName(code, property) === "className");
    if (!className) {
      return [];
    }

    const { value } = className;
    if (value.type === "StringLiteral") {
      return [value];
    }
    if (isCallExpression(value) && getText(code, value.callee) === "cn") {
      return value.arguments.flatMap((arg) => getArgumentStrings(arg, { binary: true }));
    }
    return [];
  });
}

function getSideProps(code: string, file: t.File) {
  return getDescendants(file, t.isJSXOpeningElement).flatMap((element) => {
    if (!RTL_SIDE_PROP_COMPONENTS.includes(getText(code, element.name))) {
      return [];
    }

    const side = element.attributes.find(
      (attribute) => attribute.type === "JSXAttribute" && getText(code, attribute.name) === "side",
    );
    return side?.type === "JSXAttribute" && side.value?.type === "StringLiteral" ? [side.value] : [];
  });
}

function getSideDefaults(code: string, file: t.File) {
  const functions = getDescendants(file, t.isFunctionDeclaration);
  const elements = getDescendants(
    file,
    (node): node is t.ObjectPattern | t.ArrayPattern => t.isObjectPattern(node) || t.isArrayPattern(node),
  ).flatMap((pattern) =>
    pattern.type === "ObjectPattern"
      ? pattern.properties.map((property) => (property.type === "ObjectProperty" ? property.value : property))
      : pattern.elements,
  );

  return elements.flatMap((element) => {
    if (
      element?.type !== "AssignmentPattern" ||
      getText(code, element.left) !== "side" ||
      element.right.type !== "StringLiteral"
    ) {
      return [];
    }

    const functionName = functions.filter((fn) => fn.start! <= element.start! && element.end! <= fn.end!).at(-1)
      ?.id?.name;
    return functionName && RTL_SIDE_PROP_COMPONENTS.includes(functionName) ? [element.right] : [];
  });
}

function getSideEdit(code: string, literal: t.StringLiteral, sideMappings: Record<string, string>): TextEdit[] {
  const mappedValue = sideMappings[stripQuotes(getText(code, literal))];
  if (!mappedValue) {
    return [];
  }

  return [
    {
      start: literal.start!,
      end: literal.end!,
      text: getReplacementText(code, literal.start!, `"${mappedValue}"`),
    },
  ];
}
