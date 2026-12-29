import { tabbables } from "@statosphere/ui/lib/tabbable";

export default (element: HTMLElement) => {
  Object.assign(globalThis, { reached: () => tabbables(element).map((one) => one.id) });
};
