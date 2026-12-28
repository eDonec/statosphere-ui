import { autoplay, type AutoplayOptions } from "../lib/carousel-autoplay";
import { plug } from "../lib/carousel-plugin";

export default (marker: HTMLElement, options: Omit<AutoplayOptions, "delay" | "rootNode"> & { delay?: number }) => plug(marker, autoplay(options));
