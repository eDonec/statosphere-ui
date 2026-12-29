export function typeahead(): { active(): boolean; seek(key: string, names: readonly (string | undefined)[], at: number): number } {
  let typed = "";
  let forget: ReturnType<typeof setTimeout> | undefined;
  return {
    active: () => !!typed,
    seek(key, names, at) {
      clearTimeout(forget);
      typed += key.toLowerCase();
      forget = setTimeout(() => (typed = ""), 500);
      const find = (text: string, from: number): number => {
        const turned = names.map((_, step) => (from + step) % names.length);
        return turned.find((index) => names[index]?.toLowerCase().startsWith(text)) ?? -1;
      };
      const found = find(typed, Math.max(at, 0) + (typed.length === 1 && at >= 0 ? 1 : 0));
      return found < 0 && [...typed].every((letter) => letter === typed[0]) ? find(typed[0]!, at + 1) : found;
    },
  };
}

export const isLetter = (event: KeyboardEvent): boolean => event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey;
