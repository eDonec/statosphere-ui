type Format = "className" | "hex" | "rgb" | "hsl" | "oklch" | "var";

const values: Record<Format, (swatch: HTMLElement) => string> = {
  className: (swatch) => swatch.dataset.color!,
  hex: (swatch) => swatch.dataset.hex!,
  rgb: (swatch) => [1, 3, 5].map((at) => Number.parseInt(swatch.dataset.hex!.slice(at, at + 2), 16)).join(" "),
  hsl: (swatch) => swatch.dataset.hsl!,
  oklch: (swatch) => swatch.style.getPropertyValue("--bg"),
  var: (swatch) => `--color-${swatch.dataset.color}`,
};

export default (palettes: HTMLElement) => {
  const listening = new AbortController();
  const selects = palettes.querySelectorAll("select");
  const status = palettes.querySelector<HTMLElement>("[role=status]")!;
  let format: Format = "hsl";
  let copied: string | undefined;

  const mark = () => {
    palettes.querySelector("[data-last-copied]")?.removeAttribute("data-last-copied");
    if (copied) palettes.querySelector(`[data-color="${CSS.escape(copied)}"]`)?.setAttribute("data-last-copied", "true");
  };
  const show = () => {
    for (const select of selects) select.value = format;
  };
  const read = () => {
    try {
      const kept = JSON.parse(localStorage.colors ?? "{}");
      if (kept.format in values) format = kept.format;
      copied = kept.copied;
    } catch {}
    show();
    mark();
  };
  const keep = () => {
    try {
      localStorage.colors = JSON.stringify({ format, copied });
    } catch {}
  };

  palettes.addEventListener(
    "change",
    (event) => {
      format = (event.target as HTMLSelectElement).value as Format;
      show();
      keep();
    },
    { signal: listening.signal },
  );
  palettes.addEventListener(
    "click",
    async (event) => {
      const swatch = (event.target as Element).closest<HTMLElement>("[data-color]");
      if (!swatch) return;
      const value = values[format](swatch);
      await navigator.clipboard.writeText(value);
      copied = swatch.dataset.color;
      status.textContent = `Copied ${value} to clipboard.`;
      mark();
      keep();
    },
    { signal: listening.signal },
  );
  addEventListener("storage", (event) => event.key === "colors" && read(), { signal: listening.signal });
  read();
  return () => listening.abort();
};
