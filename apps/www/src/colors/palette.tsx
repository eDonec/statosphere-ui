import { NativeSelect, NativeSelectOption } from "@statosphere/ui/native-select";
import { type Color, type ColorPalette, colorFormats } from "@statosphere/ui/themes/colors";

const Swatch = ({ color }: { color: Color }) => (
  <button
    type="button"
    data-color={color.id}
    data-hex={color.hex}
    data-hsl={color.hsl}
    aria-label={`Copy ${color.id}`}
    class="group relative flex aspect-[3/1] w-full flex-1 cursor-pointer flex-col gap-2 text-(--text) sm:aspect-[2/3] sm:h-auto sm:w-auto"
    style={{ "--bg": color.oklch, "--text": color.foreground }}
  >
    <svg viewBox="0 0 24 24" aria-hidden="true" class="absolute top-4 right-4 z-10 size-3.5 opacity-0 transition-opacity group-hover:opacity-100 group-data-[last-copied=true]:hidden">
      <use href="#clipboard" />
    </svg>
    <svg viewBox="0 0 24 24" aria-hidden="true" class="absolute top-4 right-4 z-10 hidden size-3.5 group-data-[last-copied=true]:block">
      <use href="#check" />
    </svg>
    <span class="border-ghost block w-full flex-1 rounded-md bg-(--bg) after:rounded-lg after:border-input md:rounded-lg" />
    <span class="flex w-full flex-col items-center justify-center gap-1 font-mono text-xs text-muted-foreground tabular-nums transition-colors group-hover:text-foreground group-data-[last-copied=true]:text-primary">
      <span class="sm:hidden xl:flex">{color.className}</span>
      <span class="hidden sm:flex xl:hidden">{color.scale}</span>
    </span>
  </button>
);

export const Marks = () => (
  <svg class="hidden" aria-hidden="true">
    <symbol id="clipboard" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
    </symbol>
    <symbol id="check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M20 6 9 17l-5-5" />
    </symbol>
  </svg>
);

export const Palette = ({ palette }: { palette: ColorPalette }) => (
  <div id={palette.name} class="scroll-mt-20 rounded-lg">
    <div class="flex items-center px-4">
      <h2 class="flex-1 pl-1 text-sm font-medium capitalize">{palette.name}</h2>
      <label class="ml-auto flex h-8 items-center rounded-md bg-secondary pl-3 text-sm font-medium text-secondary-foreground focus-within:ring-3 focus-within:ring-ring/50">
        Format:
        <NativeSelect size="sm" class="font-mono text-muted-foreground *:data-[slot=native-select]:field-sizing-content *:data-[slot=native-select]:h-8 *:data-[slot=native-select]:border-0 *:data-[slot=native-select]:bg-transparent *:data-[slot=native-select]:text-sm *:data-[slot=native-select]:ring-0">
          {colorFormats.map((format) => (
            <NativeSelectOption value={format} selected={format === "hsl"}>
              {format}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </label>
    </div>
    <div class="flex flex-col gap-4 py-4 sm:flex-row sm:gap-2">
      {palette.colors.map((color) => (
        <Swatch color={color} />
      ))}
    </div>
  </div>
);
