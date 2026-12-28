import type { Children } from "statosphere";
import { type Installation, preferences } from "../preferences";

const list = "relative inline-flex w-fit items-center justify-start gap-4 text-muted-foreground";
const trigger =
  "inline-flex cursor-pointer items-center border-b-2 border-transparent px-0 pb-3 text-base font-medium whitespace-nowrap text-muted-foreground outline-none hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50 aria-selected:border-primary aria-selected:text-foreground";

interface TabsKind {
  id: string;
  installation: boolean;
}

const Kind = $context<TabsKind>();
export const Chosen = $context.live<{ value: string }>();

const arrow = (event: KeyboardEvent & { currentTarget: HTMLElement }) => {
  const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
  if (!step) return;
  const tabs = [...event.currentTarget.querySelectorAll<HTMLElement>("[role=tab]")];
  const next = tabs.at((tabs.indexOf(document.activeElement as HTMLElement) + step) % tabs.length);
  next?.focus();
  next?.click();
};

export function CodeTabs({ children }: { children: Children }) {
  return (
    <div data-slot="tabs" data-not-typeset-root class="relative mt-6 flex w-full flex-col gap-2 *:[[role=tablist]]:gap-6">
      <Kind.Provider value={{ id: $id(), installation: true }}>{children}</Kind.Provider>
    </div>
  );
}

function ChosenTabs({ start, children }: { start: string; children: Children }) {
  let value = $state(start);
  return (
    <div data-slot="tabs" class="relative mt-6 flex w-full flex-col gap-2">
      <Chosen.Provider value={{ value }}>{children}</Chosen.Provider>
    </div>
  );
}

export function Tabs({ defaultValue, children }: { defaultValue: string; children: Children }) {
  return (
    <Kind.Provider value={{ id: $id(), installation: false }}>
      <ChosenTabs start={defaultValue}>{children}</ChosenTabs>
    </Kind.Provider>
  );
}

export const TabsList = ({ children }: { children: Children }) => (
  <div role="tablist" class={list} onKeyDown={arrow}>
    {children}
  </div>
);

function InstallationTrigger({ id, value, children }: { id: string; value: Installation; children: Children }) {
  return (
    <button
      type="button"
      role="tab"
      id={`${id}-${value}`}
      aria-controls={`${id}-${value}-panel`}
      aria-selected={preferences.installation === value}
      tabindex={preferences.installation === value ? 0 : -1}
      class={trigger}
      onClick={() => (preferences.installation = value)}
    >
      {children}
    </button>
  );
}

function ChosenTrigger({ id, value, children }: { id: string; value: string; children: Children }) {
  const chosen = $use(Chosen);
  return (
    <button
      type="button"
      role="tab"
      id={`${id}-${value}`}
      aria-controls={`${id}-${value}-panel`}
      aria-selected={chosen.value === value}
      tabindex={chosen.value === value ? 0 : -1}
      class={trigger}
      onClick={() => (chosen.value = value)}
    >
      {children}
    </button>
  );
}

export function TabsTrigger({ value, children }: { value: string; children: Children }) {
  const { id, installation } = $use(Kind);
  return installation ? (
    <InstallationTrigger id={id} value={value as Installation}>{children}</InstallationTrigger>
  ) : (
    <ChosenTrigger id={id} value={value}>{children}</ChosenTrigger>
  );
}

const panel = "relative flex-1 outline-none [&_h3]:text-base [&_h3]:font-medium *:[figure]:first:mt-0 [&>.steps]:mt-6";

function ChosenPanel({ id, value, children }: { id: string; value: string; children: Children }) {
  const chosen = $use(Chosen);
  return (
    <div role="tabpanel" id={`${id}-${value}-panel`} aria-labelledby={`${id}-${value}`} hidden={chosen.value !== value} class={panel}>
      {children}
    </div>
  );
}

export function TabsContent({ value, children }: { value: string; children: Children }) {
  const { id, installation } = $use(Kind);
  return installation ? (
    <div role="tabpanel" id={`${id}-${value}-panel`} aria-labelledby={`${id}-${value}`} data-installation-panel={value} class={panel}>
      {children}
    </div>
  ) : (
    <ChosenPanel id={id} value={value}>{children}</ChosenPanel>
  );
}
