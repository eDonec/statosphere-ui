import { ThemeCode } from "../examples-pages/theme-code";
import { ThemeSelect } from "../examples-pages/theme-select";
import { kinds } from "./kinds";

export const ChartsNav = ({ path }: { path: string }) => (
  <div id="charts" class="container-wrapper scroll-mt-24">
    <div class="container flex items-center justify-between gap-4 py-4">
      <nav aria-label="Charts" class="no-scrollbar flex min-w-0 flex-1 items-center overflow-x-auto">
        {kinds.map(({ type, name }) => {
          const href = `/charts/${type}/`;
          return (
            <a
              href={`${href}#charts`}
              aria-current={href === path ? "page" : undefined}
              class="flex h-7 shrink-0 items-center justify-center px-4 text-center text-base font-medium text-muted-foreground transition-colors hover:text-primary aria-[current=page]:text-primary"
            >
              {name}
            </a>
          );
        })}
      </nav>
      <div class="hidden items-center gap-2 md:flex">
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
