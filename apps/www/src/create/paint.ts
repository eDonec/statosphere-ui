import { type Design, isAvailable, isSquare, isTranslucent } from "./design";

const setText = (element: Element | null | undefined, text: string): void => {
  if (element && element.textContent !== text) element.textContent = text;
};

export function paint(root: HTMLElement, design: Design, locks: readonly string[], dark: boolean): void {
  const { menuColor, style } = design;
  const square = isSquare(style);
  const translucent = isTranslucent(menuColor);
  const values: Record<string, string> = {
    ...design,
    radius: square ? "none" : design.radius,
    color: menuColor.startsWith("inverted") ? "inverted" : "default",
    surface: translucent ? "translucent" : "solid",
  };
  const isOff = (field: string, value: string): boolean =>
    (value === "inverted" && dark) || (value === "bold" && translucent) || (field === "radius" && value === "large" && style === "rhea");

  for (const picker of root.querySelectorAll<HTMLElement>("[data-picker]")) {
    const shown: string[] = [];
    for (const group of picker.querySelectorAll<HTMLElement>("[data-field]")) {
      const field = group.dataset.field!;
      const chosen = values[field]!;
      for (const item of group.querySelectorAll<HTMLElement>("[data-value]")) {
        const value = item.dataset.value!;
        item.ariaChecked = `${value === chosen}`;
        item.ariaDisabled = isOff(field, value) ? "true" : null;
        if (field === "theme" || field === "chartColor") item.hidden = !isAvailable(value, design.baseColor);
        if (value === "inherit") {
          const body = root.querySelector<HTMLElement>(`[data-field=font] [data-value=${design.font}]`)!;
          setText(item.querySelector("[data-label]"), body.querySelector("[data-label]")!.textContent);
          item.dataset.look = body.dataset.look;
        }
        if (value !== chosen) continue;
        shown.push(item.querySelector("[data-label]")!.textContent);
        picker.dataset.chosen = value;
        const swatch = picker.querySelector<HTMLElement>("[data-swatch]")!;
        if (item.dataset.look) swatch.style.setProperty("--look", item.dataset.look);
        for (const mark of swatch.querySelectorAll<HTMLElement>("[data-when]")) mark.toggleAttribute("hidden", mark.dataset.when !== value);
      }
      if (field === "radius") picker.querySelector("button")!.disabled = square;
    }
    setText(picker.querySelector("[data-shown]"), shown.join(" / "));
  }
  for (const lock of root.querySelectorAll<HTMLElement>("[data-lock]")) {
    const locked = locks.includes(lock.dataset.lock!);
    lock.ariaPressed = `${locked}`;
    lock.title = locked ? "Unlock" : "Lock";
  }
}
