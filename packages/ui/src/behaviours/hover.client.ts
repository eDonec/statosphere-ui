import { type HoverOptions, startHover } from "./hover";

export type { HoverOptions };

export default (element: HTMLElement, options: HoverOptions) => startHover(element, options);
