import refusePress from "./refuse-press.client";

export default (element: HTMLElement) => {
  const free = refusePress(element);
  const down = (event: KeyboardEvent) => {
    if (event.target !== element || (event.key !== "Enter" && event.key !== " ") || (element as HTMLAnchorElement).href) return;
    event.preventDefault();
    if (event.key === "Enter") element.click();
  };
  const up = (event: KeyboardEvent) => {
    if (event.target === element && event.key === " ") element.click();
  };
  element.addEventListener("keydown", down);
  element.addEventListener("keyup", up);
  return () => {
    free();
    element.removeEventListener("keydown", down);
    element.removeEventListener("keyup", up);
  };
};
