import { Button } from "@statosphere/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@statosphere/ui/card";
import { FieldGroup, FieldSeparator } from "@statosphere/ui/field";
import { ArrowHorizontalIcon, ParagraphSpacingIcon, TextSmallcapsIcon } from "@statosphere/ui/icons/hugeicons";
import { MenuGroup } from "@statosphere/ui/lib/menu";
import { FONT_DEFINITIONS } from "@statosphere/ui/themes/font-definitions";
import { Action, Choice, Choices, MainMenu, Picker, PickerLabel, PickerSeparator } from "../create/picker";
import { titleOf } from "../create/names";
import { DEFAULTS, flows, fonts, leadings, measures, type Param, sizes } from "./params";

const Divider = () => <FieldSeparator class="hidden md:block" />;

const LineHeight = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="size-4.5" aria-hidden="true">
    <path d="M4.5 3.5H19.5M4.5 20.5H19.5M17 17L14.8905 11.4741C13.9109 8.90801 13.4211 7.625 12.625 7.625C11.8289 7.625 11.3391 8.90801 10.3595 11.4741L8.25 17M9.5 13H15.75" />
  </svg>
);

const OptionPicker = ({ label, param, swatch, options, class: look }: { label: string; param: Param; swatch: JSX.Element; options: readonly { value: string; label: string }[]; class?: string }) => (
  <Picker label={label} part={param} shown={options.find(({ value }) => value === DEFAULTS[param])!.label} swatch={swatch} class={look}>
    <Choices field={param}>
      {options.map(({ value, label: title }) => (
        <Choice value={value}>{title}</Choice>
      ))}
    </Choices>
  </Picker>
);

const kinds = [
  ["sans", "Sans"],
  ["serif", "Serif"],
  ["mono", "Mono"],
] as const;

const FontPicker = ({ label, param }: { label: string; param: Param }) => (
  <Picker label={label} part={param} shown={titleOf(DEFAULTS[param === "heading" ? "body" : param])} swatch={<span class="[font-family:var(--look)]">Aa</span>} height="max-h-96">
    <Choices field={param}>
      {param === "heading" ? (
        <>
          <Choice value="inherit">Body font</Choice>
          <PickerSeparator />
        </>
      ) : null}
      {kinds.map(([kind, title]) => (
        <>
          <PickerLabel>{title}</PickerLabel>
          {FONT_DEFINITIONS.filter(({ name, type }) => type === kind && fonts.includes(name)).map(({ name, title: shown, family }) => (
            <Choice value={name} look={family}>
              {shown}
            </Choice>
          ))}
        </>
      ))}
    </Choices>
  </Picker>
);

const plain = "min-w-0 flex-1 touch-manipulation bg-transparent! px-2! py-0! text-sm! transition-none select-none hover:bg-muted! md:flex-none pointer-coarse:h-10!";

export const Customizer = () => (
  <Card size="sm" class="dark isolate z-10 max-h-full min-h-0 w-full self-start rounded-2xl bg-card/90 backdrop-blur-xl [anchor-name:--customizer] md:w-(--customizer-width)">
    <CardHeader class="hidden items-center justify-between gap-2 border-b md:flex">
      <MainMenu>
        <MenuGroup aria-labelledby={undefined}>
          <Action data-action="shuffle" keys="R">
            Shuffle
          </Action>
          <Action data-action="mode" keys="D">
            Light/Dark
          </Action>
        </MenuGroup>
        <PickerSeparator />
        <MenuGroup aria-labelledby={undefined}>
          <Action data-action="undo" keys="Ctrl+Z" mac="⌘Z">
            Undo
          </Action>
          <Action data-action="redo" keys="Ctrl+Shift+Z" mac="⇧⌘Z">
            Redo
          </Action>
          <PickerSeparator />
          <Action data-action="reset" keys="⇧R">
            Reset
          </Action>
        </MenuGroup>
      </MainMenu>
    </CardHeader>
    <CardContent class="no-scrollbar min-h-0 flex-1 overflow-x-auto overflow-y-hidden max-md:px-0 md:overflow-y-auto">
      <FieldGroup class="flex-row gap-2.5 py-px **:data-[slot=field-separator]:-mx-4 **:data-[slot=field-separator]:w-auto max-md:px-3 md:flex-col md:gap-3.25">
        <OptionPicker label="Measure" param="measure" swatch={<ArrowHorizontalIcon class="size-4.5" />} options={measures} class="max-[28rem]:hidden" />
        <Divider />
        <FontPicker label="Heading" param="heading" />
        <FontPicker label="Body" param="body" />
        <FontPicker label="Mono" param="mono" />
        <Divider />
        <OptionPicker label="Size" param="scale" swatch={<TextSmallcapsIcon class="size-4.5" />} options={sizes} />
        <OptionPicker label="Leading" param="leading" swatch={<LineHeight />} options={leadings} />
        <OptionPicker label="Flow" param="flow" swatch={<ParagraphSpacingIcon class="size-4.5" />} options={flows} />
        <div aria-hidden="true" class="w-0.5 shrink-0 md:hidden" />
      </FieldGroup>
    </CardContent>
    <CardFooter class="flex min-w-0 flex-row-reverse gap-2 border-t md:flex-col md:**:[button]:w-full">
      <Button variant="outline" data-action="shuffle" class={plain}>
        Shuffle
      </Button>
      <Button variant="outline" data-action="code" class={`${plain} xl:hidden`}>
        Get Code
      </Button>
    </CardFooter>
  </Card>
);
