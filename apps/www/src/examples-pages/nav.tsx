import { NativeSelect, NativeSelectOption } from "@statosphere/ui/native-select";
import { baseColors } from "@statosphere/ui/themes/legacy";
import palette from "../behaviours/palette.client";
import { ThemeCode } from "./theme-code";

const themes = baseColors.filter(({ name }) => !["slate", "stone", "gray", "zinc"].includes(name)).toSorted((a, b) => a.name.localeCompare(b.name));

const examples = [
  { href: "/", label: "Examples" },
  { href: "/examples/dashboard/", label: "Dashboard" },
  { href: "/examples/tasks/", label: "Tasks" },
  { href: "/examples/playground/", label: "Playground" },
  { href: "/examples/authentication/", label: "Authentication" },
  { href: "/examples/rtl/", label: "RTL", fresh: true },
];

export const ExamplesNav = ({ path }: { path: string }) => (
  <div id="examples" class="style-nova container-wrapper hidden scroll-mt-24 md:block">
    <div class="container flex items-center justify-between gap-4 py-4">
      <nav aria-label="Examples" class="no-scrollbar flex flex-1 items-center overflow-x-auto">
        {examples.map(({ href, label, fresh }) => (
          <a
            href={href}
            aria-current={href === path ? "page" : undefined}
            class="flex h-7 shrink-0 items-center justify-center gap-2 px-4 text-center text-base font-medium text-muted-foreground transition-colors hover:text-primary aria-[current=page]:text-primary"
          >
            {label}
            {fresh ? <span class="flex size-2 rounded-full bg-blue-500" title="New" /> : null}
          </a>
        ))}
      </nav>
      <div class="me-4 flex items-center gap-2">
        <div use={palette}>
          <NativeSelect aria-label="Theme" class="w-36 *:[select]:w-full">
            {themes.map(({ name, label }) => (
              <NativeSelectOption value={name} selected={name === "neutral"}>
                {label}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
        <ThemeCode />
      </div>
    </div>
  </div>
);
