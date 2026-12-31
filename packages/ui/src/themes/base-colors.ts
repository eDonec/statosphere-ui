import { THEMES } from "./themes";

const names = new Set(["neutral", "stone", "zinc", "mauve", "olive", "mist", "taupe"]);

export const BASE_COLORS = THEMES.filter(({ name }) => names.has(name));
