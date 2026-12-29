declare global {
  namespace JSX {
    interface HandlerEvents {
      onReorder: CustomEvent<{ from: number; to: number }>;
    }
  }
}

export default (root: HTMLElement) => {
  const stop = new AbortController();
  const { signal } = stop;
  const said = document.createElement("div");
  said.className = "sr-only";
  said.role = "status";
  root.append(said);
  let rows: HTMLElement[] = [];
  let boxes: DOMRect[] = [];
  let from = -1;
  let to = -1;
  let start = 0;
  let byKey = false;

  const middle = ({ top, height }: DOMRect): number => top + height / 2;
  const move = (by: number): void => {
    const own = boxes[from]!;
    const shift = Math.max(boxes[0]!.top - own.top, Math.min(boxes.at(-1)!.bottom - own.bottom, by));
    const at = middle(own) + shift;
    to = boxes.reduce((best, box, index) => (Math.abs(middle(box) - at) < Math.abs(middle(boxes[best]!) - at) ? index : best), 0);
    rows.forEach((row, index) => {
      const step = index === from ? shift : index > from && index <= to ? -own.height : index < from && index >= to ? own.height : 0;
      row.style.translate = step ? `0 ${step}px` : "";
    });
  };
  const begin = (handle: Element, y: number, keys: boolean): void => {
    const row = handle.closest("tr")!;
    rows = [...row.parentElement!.children] as HTMLElement[];
    boxes = rows.map((each) => each.getBoundingClientRect());
    from = to = rows.indexOf(row);
    start = y + scrollY;
    byKey = keys;
    row.dataset.dragging = "true";
    for (const each of rows) if (each !== row) each.style.transition = "translate 200ms";
    said.textContent = `Picked up row ${from + 1} of ${rows.length}.`;
  };
  const end = (keep: boolean): void => {
    if (from < 0) return;
    const detail = { from, to };
    for (const each of rows) {
      each.style.translate = "";
      each.style.transition = "";
    }
    delete rows[from]!.dataset.dragging;
    from = -1;
    said.textContent = keep ? `Dropped at row ${detail.to + 1}.` : "The move was cancelled.";
    if (keep && detail.from !== detail.to) root.dispatchEvent(new CustomEvent("reorder", { bubbles: true, detail }));
  };
  const handleOf = (event: Event): HTMLElement | null => (event.target as Element).closest<HTMLElement>("[data-drag]");

  root.addEventListener(
    "pointerdown",
    (event) => {
      const handle = handleOf(event);
      if (!handle || event.button) return;
      end(false);
      begin(handle, event.clientY, false);
      handle.setPointerCapture(event.pointerId);
    },
    { signal },
  );
  root.addEventListener("pointermove", (event) => from >= 0 && !byKey && move(event.clientY + scrollY - start), { signal });
  root.addEventListener("pointerup", () => !byKey && end(true), { signal });
  root.addEventListener("pointercancel", () => !byKey && end(false), { signal });
  root.addEventListener("focusout", () => byKey && end(false), { signal });
  root.addEventListener(
    "keydown",
    (event) => {
      const handle = handleOf(event);
      const { key } = event;
      if (key === "Escape" && from >= 0) {
        event.preventDefault();
        end(false);
      } else if (handle && (key === " " || key === "Enter")) {
        event.preventDefault();
        if (from < 0) return begin(handle, 0, true);
        const focused = handle;
        byKey = false;
        end(true);
        focused.focus();
      } else if (from >= 0 && byKey && (key === "ArrowUp" || key === "ArrowDown")) {
        event.preventDefault();
        const next = Math.max(0, Math.min(rows.length - 1, to + (key === "ArrowDown" ? 1 : -1)));
        move(middle(boxes[next]!) - middle(boxes[from]!));
        said.textContent = `Row ${from + 1} is over row ${next + 1}.`;
      }
    },
    { signal },
  );
  return () => {
    stop.abort();
    said.remove();
  };
};
