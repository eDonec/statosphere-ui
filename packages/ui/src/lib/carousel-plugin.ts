import type { CarouselPlugin } from "./carousel";

declare global {
  namespace JSX {
    interface HandlerEvents {
      onCarouselPlugin: CustomEvent<CarouselPlugin>;
    }
  }
}

export const plug = (marker: HTMLElement, plugin: CarouselPlugin) =>
  void marker.dispatchEvent(new CustomEvent("carouselplugin", { bubbles: true, detail: plugin }));
