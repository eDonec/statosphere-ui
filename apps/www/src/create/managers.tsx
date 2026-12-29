import { managers } from "../../docs-engine/commands";
import { preferences } from "../../docs-engine/preferences";

const arrow = (event: KeyboardEvent & { currentTarget: HTMLElement }) => {
  const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
  if (!step) return;
  const tabs = [...event.currentTarget.querySelectorAll<HTMLElement>("[role=tab]")];
  const next = tabs.at((tabs.indexOf(document.activeElement as HTMLElement) + step) % tabs.length);
  next?.focus();
  next?.click();
};

export function Managers({ panel, class: look }: { panel: string; class?: string }) {
  return (
    <div role="tablist" aria-label="Package manager" data-slot="tabs-list" class={["cn-tabs-list inline-flex h-8 w-fit items-center justify-center rounded-lg p-[3px] font-mono text-muted-foreground", look]} onKeyDown={arrow}>
      {managers.map((name) => (
        <button
          type="button"
          role="tab"
          id={`${panel}-${name}`}
          aria-controls={panel}
          aria-selected={preferences.manager === name}
          tabindex={preferences.manager === name ? 0 : -1}
          data-slot="tabs-trigger"
          class="cn-tabs-trigger relative inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center py-0! leading-none whitespace-nowrap text-foreground/60 outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-selected:bg-background aria-selected:text-foreground dark:text-muted-foreground dark:hover:text-foreground dark:aria-selected:border-input dark:aria-selected:bg-input/30 dark:aria-selected:text-foreground"
          onClick={() => (preferences.manager = name)}
        >
          {name}
        </button>
      ))}
    </div>
  );
}
