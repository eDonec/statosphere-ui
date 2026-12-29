interface Rules {
  body: string;
  locks: readonly string[];
  isOff?: (field: string, value: string) => boolean;
  isHidden?: (field: string, value: string) => boolean;
}

const setText = (element: Element | null | undefined, text: string): void => {
  if (element && element.textContent !== text) element.textContent = text;
};

export function mark(root: HTMLElement, values: Readonly<Record<string, string>>, { body, locks, isOff, isHidden }: Rules): void {
  for (const picker of root.querySelectorAll<HTMLElement>("[data-picker]")) {
    const shown: string[] = [];
    for (const group of picker.querySelectorAll<HTMLElement>("[data-field]")) {
      const field = group.dataset.field!;
      const chosen = values[field]!;
      for (const item of group.querySelectorAll<HTMLElement>("[data-value]")) {
        const value = item.dataset.value!;
        item.ariaChecked = `${value === chosen}`;
        item.ariaDisabled = isOff?.(field, value) ? "true" : null;
        item.hidden = isHidden?.(field, value) ?? false;
        if (value === "inherit") {
          const font = root.querySelector<HTMLElement>(`[data-field=${body}] [data-value=${values[body]}]`)!;
          setText(item.querySelector("[data-label]"), font.querySelector("[data-label]")!.textContent);
          item.dataset.look = font.dataset.look;
        }
        if (value !== chosen) continue;
        shown.push(item.querySelector("[data-label]")!.textContent);
        picker.dataset.chosen = value;
        const swatch = picker.querySelector<HTMLElement>("[data-swatch]")!;
        if (item.dataset.look) swatch.style.setProperty("--look", item.dataset.look);
        for (const drawing of swatch.querySelectorAll<HTMLElement>("[data-when]")) drawing.toggleAttribute("hidden", drawing.dataset.when !== value);
      }
    }
    setText(picker.querySelector("[data-shown]"), shown.join(" / "));
  }
  for (const lock of root.querySelectorAll<HTMLElement>("[data-lock]")) {
    const locked = locks.includes(lock.dataset.lock!);
    lock.ariaPressed = `${locked}`;
    lock.title = locked ? "Unlock" : "Lock";
  }
}

export function markHistory(root: HTMLElement, at: number, length: number): void {
  root.querySelector("[data-action=undo]")!.ariaDisabled = at === 0 ? "true" : null;
  root.querySelector("[data-action=redo]")!.ariaDisabled = at === length - 1 ? "true" : null;
}
