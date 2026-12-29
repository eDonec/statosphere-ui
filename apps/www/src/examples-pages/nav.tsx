import { ThemeCode } from "./theme-code";
import { ThemeSelect } from "./theme-select";

const examples = [
  { href: "/", label: "Examples" },
  { href: "/examples/dashboard/", label: "Dashboard" },
  { href: "/examples/tasks/", label: "Tasks" },
  { href: "/examples/playground/", label: "Playground" },
  { href: "/examples/authentication/", label: "Authentication" },
  { href: "/examples/rtl/", label: "RTL", fresh: true },
];

export const ExamplesNav = ({ path }: { path: string }) => (
  <div id="examples" class="container-wrapper hidden scroll-mt-24 md:block">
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
        <div class="style-nova">
          <ThemeSelect />
        </div>
        <div class="style-vega">
          <ThemeCode />
        </div>
      </div>
    </div>
  </div>
);
