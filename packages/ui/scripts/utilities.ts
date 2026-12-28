export const split = (utility: string): readonly [variants: string, look: string] => {
  let depth = 0;
  let at = 0;
  for (const [index, letter] of [...utility].entries()) {
    if ("[(".includes(letter)) depth += 1;
    else if ("])".includes(letter)) depth -= 1;
    else if (letter === ":" && depth === 0) at = index + 1;
  }
  return [utility.slice(0, at), utility.slice(at)];
};

const logical: readonly (readonly [string, string])[] = [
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
  ["rounded-tl-", "rounded-ss-"],
  ["rounded-tr-", "rounded-se-"],
  ["rounded-bl-", "rounded-es-"],
  ["rounded-br-", "rounded-ee-"],
  ["rounded-l-", "rounded-s-"],
  ["rounded-r-", "rounded-e-"],
  ["border-l-", "border-s-"],
  ["border-r-", "border-e-"],
  ["scroll-ml-", "scroll-ms-"],
  ["scroll-mr-", "scroll-me-"],
  ["scroll-pl-", "scroll-ps-"],
  ["scroll-pr-", "scroll-pe-"],
];
const whole: Record<string, string> = {
  "border-l": "border-s",
  "border-r": "border-e",
  "text-left": "text-start",
  "text-right": "text-end",
  "float-left": "float-start",
  "float-right": "float-end",
  "clear-left": "clear-start",
  "clear-right": "clear-end",
};
const turned: Record<string, string> = { "cursor-w-resize": "cursor-e-resize", "cursor-e-resize": "cursor-w-resize" };

export const directed = (utility: string): string[] => {
  const [variants, look] = split(utility);
  if (/(?:^|:)(?:rtl|ltr):/.test(variants)) return [utility];
  const mirror = (other: string): string[] => [utility, `rtl:${variants}${other}`];
  if (look.startsWith("-translate-x-")) return mirror(look.slice(1));
  if (look.startsWith("translate-x-")) return mirror(`-${look}`);
  if (/^(?:space|divide)-x-/.test(look)) return mirror(`${look.slice(0, look.indexOf("-x-"))}-x-reverse`);
  if (turned[look]) return mirror(turned[look]);
  const side = /data-\[side=inline-(start|end)\]/.exec(variants);
  if (side) return [variants + look.replace(/^(slide-(?:in-from|out-to))-(left|right)/, (all, move: string, from: string) => ((side[1] === "start") === (from === "right") ? `${move}-${from === "right" ? "end" : "start"}` : all))];
  if (whole[look]) return [variants + whole[look]];
  const physical = /data-\[side=(?:left|right)\]/.test(variants);
  const found = logical.find(([from]) => look.startsWith(from) && !(physical && /^-?(?:left|right)-/.test(from)));
  return [found ? variants + found[1] + look.slice(found[0].length) : utility];
};
