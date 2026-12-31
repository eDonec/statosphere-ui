import asButton from "./as-button.client";
import copy from "./copy.client";

export default (element: HTMLElement) => {
  const stops = [asButton(element), copy(element)];
  return () => {
    for (const stop of stops) stop?.();
  };
};
