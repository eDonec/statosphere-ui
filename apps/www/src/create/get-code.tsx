import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@statosphere/ui/dialog";
import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel, FieldLegend, FieldSeparator, FieldSet, FieldTitle } from "@statosphere/ui/field";
import { Globe02Icon, HandPointingRight04Icon } from "@statosphere/ui/icons/hugeicons";
import { RadioGroup, RadioGroupItem } from "@statosphere/ui/radio-group";
import { Switch } from "@statosphere/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@statosphere/ui/toggle-group";
import { commands } from "../../docs-engine/commands";
import { preferences } from "../../docs-engine/preferences";
import { applyCommand, type ApplyMode, applyModes, initCommand, promptOf } from "./command";
import { CopyButton, CopyIcon } from "./copied";
import { codeOf } from "./design";
import { Managers } from "./managers";
import { create, set } from "./store";

type Tab = "new" | "existing" | "theme";
type Mode = "prompt" | "command";

const pressed = "aria-pressed:bg-neutral-700/70";
const frame = "min-w-0 overflow-hidden rounded-xl border-0 ring-1 ring-border";
const Divider = () => <FieldSeparator class="-mx-6" />;

const MonorepoMark = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" class="size-4" aria-hidden="true">
    <path d="M11.9906 4.1957c-4.2998 0-7.7981 3.501-7.7981 7.8043s3.4983 7.8043 7.7981 7.8043c4.2999 0 7.7982-3.501 7.7982-7.8043s-3.4983-7.8043-7.7982-7.8043m0 11.843c-2.229 0-4.0356-1.8079-4.0356-4.0387s1.8065-4.0387 4.0356-4.0387S16.0262 9.7692 16.0262 12s-1.8065 4.0388-4.0356 4.0388m.6534-13.1249V0C18.9726.3386 24 5.5822 24 12s-5.0274 11.66-11.356 12v-2.9139c4.7167-.3372 8.4516-4.2814 8.4516-9.0861s-3.735-8.749-8.4516-9.0861M5.113 17.9586c-1.2502-1.4446-2.0562-3.2845-2.2-5.3046H0c.151 2.8266 1.2808 5.3917 3.051 7.3668l2.0606-2.0622zM11.3372 24v-2.9139c-2.02-.1439-3.8584-.949-5.3019-2.2018l-2.0606 2.0623c1.975 1.773 4.538 2.9022 7.361 3.0534z" />
  </svg>
);

function NewProject() {
  const id = $id();
  let mode = $state<Mode>("prompt");
  const command = $derived(initCommand(codeOf(create.design), { monorepo: create.monorepo, rtl: create.rtl, pointer: create.pointer }));
  const prompt = $derived(promptOf(command, create.monorepo));
  const own = $derived(commands(command)![preferences.manager]);

  return (
    <div class="no-scrollbar flex min-h-0 flex-1 flex-col overflow-y-auto">
      <FieldGroup class="shrink-0 px-6 py-4">
        <FieldSet>
          <FieldLegend variant="label" class="sr-only">
            Options
          </FieldLegend>
          <Field orientation="horizontal">
            <FieldLabel for={`${id}-pointer`}>
              <HandPointingRight04Icon class="size-4 -rotate-90" />
              Use pointer on buttons
            </FieldLabel>
            <Switch id={`${id}-pointer`} checked={create.pointer} onCheckedChange={(pointer) => set({ pointer })} />
          </Field>
          <Divider />
          <Field orientation="horizontal">
            <FieldLabel for={`${id}-monorepo`}>
              <MonorepoMark />
              Create a monorepo
            </FieldLabel>
            <Switch id={`${id}-monorepo`} checked={create.monorepo} onCheckedChange={(monorepo) => set({ monorepo })} />
          </Field>
          <Divider />
          <Field orientation="horizontal">
            <FieldLabel for={`${id}-rtl`}>
              <Globe02Icon class="size-4" />
              Enable RTL support
            </FieldLabel>
            <Switch id={`${id}-rtl`} checked={create.rtl} onCheckedChange={(rtl) => set({ rtl })} />
          </Field>
        </FieldSet>
      </FieldGroup>
      <DialogFooter class="m-0 min-h-0 min-w-0 p-6">
        <div class="flex min-h-0 w-full min-w-0 flex-col gap-3">
          <div class={`flex min-h-0 flex-col ${frame}`}>
            <div class="flex shrink-0 items-center gap-2 p-1">
              <ToggleGroup value={[mode]} onValueChange={(values) => (mode = (values[0] as Mode) ?? mode)} aria-label="Copy as" size="sm" spacing={1}>
                <ToggleGroupItem value="prompt" class={pressed}>
                  Prompt
                </ToggleGroupItem>
                <ToggleGroupItem value="command" class={pressed}>
                  Command
                </ToggleGroupItem>
              </ToggleGroup>
              <div class="ml-auto" hidden={mode === "prompt"}>
                <Managers panel={`${id}-command`} />
              </div>
            </div>
            <div class="min-h-0 overflow-y-auto border-t bg-popover p-3">
              <pre class="font-mono text-sm leading-relaxed break-words whitespace-pre-wrap" hidden={mode !== "prompt"}>
                {prompt}
              </pre>
              <div role="tabpanel" id={`${id}-command`} aria-label="Command" class="no-scrollbar overflow-x-auto" hidden={mode !== "command"}>
                <code class="font-mono text-sm whitespace-nowrap">{own}</code>
              </div>
            </div>
          </div>
          <CopyButton text={mode === "prompt" ? prompt : own} label={mode === "prompt" ? "Copy Prompt" : "Copy Command"} />
        </div>
      </DialogFooter>
    </div>
  );
}

function ExistingProject() {
  const id = $id();
  let mode = $state<ApplyMode>("full");
  const own = $derived(commands(applyCommand(codeOf(create.design), mode))![preferences.manager]);

  return (
    <div class="no-scrollbar overflow-y-auto">
      <FieldGroup class="px-6 py-4">
        <FieldSet class="gap-3">
          <FieldLegend variant="label">Apply Preset</FieldLegend>
          <FieldDescription>Pick which parts of the preset to apply.</FieldDescription>
          <RadioGroup defaultValue="full" onValueChange={(value) => (mode = value as ApplyMode)} aria-label="Apply">
            {applyModes.map(({ value, title, description }) => (
              <FieldLabel for={`${id}-${value}`}>
                <Field orientation="horizontal">
                  <RadioGroupItem value={value} id={`${id}-${value}`} />
                  <FieldContent>
                    <FieldTitle>{title}</FieldTitle>
                    <FieldDescription>{description}</FieldDescription>
                  </FieldContent>
                </Field>
              </FieldLabel>
            ))}
          </RadioGroup>
        </FieldSet>
      </FieldGroup>
      <DialogFooter class="m-0 min-w-0 p-6">
        <div class="flex w-full min-w-0 flex-col gap-3">
          <div class={frame}>
            <div class="flex items-center gap-2 py-1 pr-1.5 pl-1">
              <Managers panel={`${id}-command`} />
              <CopyIcon text={own} label="Copy command" />
            </div>
            <div role="tabpanel" id={`${id}-command`} aria-label="Command" class="no-scrollbar overflow-x-auto border-t bg-popover p-3">
              <code class="font-mono text-sm whitespace-nowrap">{own}</code>
            </div>
          </div>
          <CopyButton text={own} label="Copy Command" />
        </div>
      </DialogFooter>
    </div>
  );
}

function Theme({ shown }: { shown: boolean }) {
  let css = $state("");

  $effect(() => {
    if (!shown) return;
    const design = create.design;
    let current = true;
    import("./theme-css").then(({ themeCss }) => {
      if (current) css = themeCss(design);
    });
    return () => {
      current = false;
    };
  });

  return (
    <div class="no-scrollbar overflow-y-auto">
      <FieldGroup class="min-w-0 px-6 py-4">
        <FieldSet class="min-w-0 gap-3">
          <FieldLegend variant="label">Theme Tokens</FieldLegend>
          <FieldDescription>Copy the CSS variables for this preset.</FieldDescription>
          <div class={`w-full ${frame}`}>
            <div class="flex items-center gap-2 py-1 pr-1.5 pl-3">
              <div class="min-w-0 truncate font-mono text-sm text-muted-foreground">styles.css</div>
              <CopyIcon text={css} label="Copy theme" />
            </div>
            <div class="relative no-scrollbar max-h-[45svh] overflow-auto border-t bg-popover p-3">
              <pre class="min-w-max font-mono leading-normal whitespace-pre">
                <code>{css}</code>
              </pre>
            </div>
          </div>
        </FieldSet>
      </FieldGroup>
      <DialogFooter class="m-0 min-w-0 p-6">
        <CopyButton text={css} label="Copy Theme" />
      </DialogFooter>
    </div>
  );
}

function Parts() {
  let tab = $state<Tab>("new");
  return (
    <div class="flex min-w-0 flex-1 flex-col gap-0 overflow-hidden rounded-2xl">
      <DialogHeader class="border-b px-6 py-5">
        <DialogTitle class="sr-only">Get Code</DialogTitle>
        <ToggleGroup value={[tab]} onValueChange={(values) => (tab = (values[0] as Tab) ?? tab)} aria-label="Project type" spacing={2}>
          <ToggleGroupItem value="new" class={pressed}>
            New Project
          </ToggleGroupItem>
          <ToggleGroupItem value="existing" class={pressed}>
            Existing Project
          </ToggleGroupItem>
          <ToggleGroupItem value="theme" class={pressed}>
            Theme
          </ToggleGroupItem>
        </ToggleGroup>
      </DialogHeader>
      <div class="flex min-h-0 flex-1 flex-col" hidden={tab !== "new"}>
        <NewProject />
      </div>
      <div class="flex min-h-0 flex-1 flex-col" hidden={tab !== "existing"}>
        <ExistingProject />
      </div>
      <div class="flex min-h-0 flex-1 flex-col" hidden={tab !== "theme"}>
        <Theme shown={tab === "theme"} />
      </div>
    </div>
  );
}

export const GetCode = () => (
  <Dialog>
    <DialogContent
      data-dialog="code"
      aria-describedby=""
      class="dark top-[64px] no-scrollbar flex max-h-[calc(100svh-80px)] translate-y-0 flex-col rounded-2xl p-0 shadow-xl **:data-[slot=dialog-close]:top-4.5 **:data-[slot=dialog-close]:right-4 **:data-[slot=field-separator]:h-2 sm:max-w-xl"
    >
      <Parts />
    </DialogContent>
  </Dialog>
);
