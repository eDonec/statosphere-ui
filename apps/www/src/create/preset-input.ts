import { isPresetCode } from "../../../../packages/cli/src/preset/preset";

export function presetOf(text: string): string | null {
  const input = text.trim();
  const code = /^--preset\b\s+(.+)$/i.exec(input)?.[1]?.trim() ?? input;
  return isPresetCode(code) ? code : null;
}
