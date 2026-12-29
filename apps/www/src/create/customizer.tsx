import { Button } from "@statosphere/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@statosphere/ui/card";
import { FieldGroup, FieldSeparator } from "@statosphere/ui/field";
import { Menu02Icon } from "@statosphere/ui/icons/hugeicons";
import { MenuGroup } from "@statosphere/ui/lib/menu";
import { BASE_COLORS } from "@statosphere/ui/themes/base-colors";
import { FONT_DEFINITIONS } from "@statosphere/ui/themes/font-definitions";
import { STYLES } from "@statosphere/ui/themes/styles";
import { THEMES } from "@statosphere/ui/themes/themes";
import { CopyPreset } from "./copy-preset";
import { DEFAULT_DESIGN } from "./design";
import { logos } from "./logos";
import { titleOf } from "./names";
import { Action, Choice, Choices, MainMenu, Picker, PickerLabel, PickerSeparator } from "./picker";

const isBase = (name: string): boolean => BASE_COLORS.some((base) => base.name === name);
const Dot = () => <span class="size-4 rounded-full bg-(--look)" />;
const menuTitle = `${DEFAULT_DESIGN.menuColor.startsWith("inverted") ? "Inverted" : "Default"} / ${DEFAULT_DESIGN.menuColor.endsWith("translucent") ? "Translucent" : "Solid"}`;
const Divider = () => <FieldSeparator class="hidden md:block" />;

const StylePicker = () => (
  <Picker
    label="Style"
    part="style"
    shown={titleOf(DEFAULT_DESIGN.style)}
    swatch={
      <>
        {STYLES.map(({ name, path }) => (
          <svg data-when={name} hidden={name !== DEFAULT_DESIGN.style} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="size-4" aria-hidden="true">
            <path d={path} />
          </svg>
        ))}
      </>
    }
  >
    <Choices field="style">
      {STYLES.map(({ name, title }) => (
        <Choice value={name}>{title}</Choice>
      ))}
    </Choices>
  </Picker>
);

const BaseColorPicker = () => (
  <Picker label="Base Color" part="baseColor" shown={titleOf(DEFAULT_DESIGN.baseColor)} swatch={<Dot />}>
    <Choices field="baseColor">
      {BASE_COLORS.map(({ name, title, cssVars }) => (
        <Choice value={name} look={cssVars.dark["muted-foreground"]}>
          {title}
        </Choice>
      ))}
    </Choices>
  </Picker>
);

const ColorPicker = ({ label, part }: { label: string; part: "theme" | "chartColor" }) => (
  <Picker label={label} part={part} shown={titleOf(DEFAULT_DESIGN[part])} swatch={<Dot />} height="max-h-92">
    <Choices field={part}>
      {THEMES.filter(({ name }) => isBase(name)).map(({ name, title, cssVars }) => (
        <Choice value={name} look={cssVars.dark["muted-foreground"]}>
          {title}
        </Choice>
      ))}
      <PickerSeparator />
      {THEMES.filter(({ name }) => !isBase(name)).map(({ name, title, cssVars }) => (
        <Choice value={name} look={cssVars.dark.primary}>
          {title}
        </Choice>
      ))}
    </Choices>
  </Picker>
);

const fontKinds = ["sans", "mono", "serif"] as const;

const FontPicker = ({ label, part }: { label: string; part: "font" | "fontHeading" }) => (
  <Picker label={label} part={part} shown={titleOf(DEFAULT_DESIGN.font)} swatch={<span class="[font-family:var(--look)]">Aa</span>} height="max-h-96">
    <Choices field={part}>
      {part === "fontHeading" ? (
        <>
          <Choice value="inherit">Body font</Choice>
          <PickerSeparator />
        </>
      ) : null}
      {fontKinds.map((kind) => (
        <>
          <PickerLabel>{`${kind[0]!.toUpperCase()}${kind.slice(1)}`}</PickerLabel>
          {FONT_DEFINITIONS.filter(({ type }) => type === kind).map(({ name, title, family }) => (
            <Choice value={name} look={family}>
              {title}
            </Choice>
          ))}
        </>
      ))}
    </Choices>
  </Picker>
);

const IconLibraryPicker = () => (
  <Picker
    label="Icon Library"
    part="iconLibrary"
    shown={logos[DEFAULT_DESIGN.iconLibrary].title}
    swatch={
      <>
        {Object.entries(logos).map(([name, { logo }]) => (
          <span data-when={name} hidden={name !== DEFAULT_DESIGN.iconLibrary} class="flex size-4 *:size-full">
            {logo}
          </span>
        ))}
      </>
    }
  >
    <Choices field="iconLibrary">
      {Object.entries(logos).map(([name, { title }]) => (
        <Choice value={name}>{title}</Choice>
      ))}
    </Choices>
  </Picker>
);

const RadiusPicker = () => (
  <Picker
    label="Radius"
    part="radius"
    shown={titleOf(DEFAULT_DESIGN.radius)}
    swatch={
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="size-6 shrink-0 rotate-90" aria-hidden="true">
        <path d="M4 20v-5C4 8.925 8.925 4 15 4h5" />
      </svg>
    }
  >
    <Choices field="radius">
      <Choice value="default">Default</Choice>
      <PickerSeparator />
      <Choice value="none">None</Choice>
      <Choice value="small">Small</Choice>
      <Choice value="medium">Medium</Choice>
      <Choice value="large">Large</Choice>
    </Choices>
  </Picker>
);

const MenuPicker = () => (
  <Picker label="Menu" part="menuColor" shown={menuTitle} swatch={<Menu02Icon class="size-4" />}>
    <Choices field="color" label="Color">
      <Choice value="default">Default</Choice>
      <Choice value="inverted">Inverted</Choice>
    </Choices>
    <PickerSeparator />
    <Choices field="surface" label="Appearance">
      <Choice value="solid">Solid</Choice>
      <Choice value="translucent">Translucent</Choice>
    </Choices>
  </Picker>
);

const AccentPicker = () => (
  <Picker
    label="Menu Accent"
    part="menuAccent"
    shown={titleOf(DEFAULT_DESIGN.menuAccent)}
    class="pr-3 md:pr-0"
    swatch={
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="size-4 fill-muted-foreground/30 in-data-[chosen=bold]:fill-foreground" aria-hidden="true">
        <path d="M19 12.1294L12.9388 18.207C11.1557 19.9949 10.2641 20.8889 9.16993 20.9877C8.98904 21.0041 8.80705 21.0041 8.62616 20.9877C7.53195 20.8889 6.64039 19.9949 4.85726 18.207L2.83687 16.1811C1.72104 15.0622 1.72104 13.2482 2.83687 12.1294M19 12.1294L10.9184 4.02587M19 12.1294H2.83687M10.9184 4.02587L2.83687 12.1294M10.9184 4.02587L8.89805 2" />
        <path d="M22 20C22 21.1046 21.1046 22 20 22C18.8954 22 18 21.1046 18 20C18 18.8954 20 17 20 17C20 17 22 18.8954 22 20Z" />
      </svg>
    }
  >
    <Choices field="menuAccent">
      <Choice value="subtle">Subtle</Choice>
      <Choice value="bold">Bold</Choice>
    </Choices>
  </Picker>
);

const plain = "touch-manipulation bg-transparent! px-2! py-0! text-sm! transition-none select-none hover:bg-muted! pointer-coarse:h-10! min-w-0 flex-1 md:flex-none";

export const Customizer = () => (
  <Card size="sm" class="dark top-24 right-12 isolate z-10 max-h-full min-h-0 w-full self-start rounded-2xl bg-card/90 backdrop-blur-xl [anchor-name:--customizer] md:w-(--customizer-width)">
    <CardHeader class="hidden items-center justify-between gap-2 border-b md:flex">
      <MainMenu>
        <MenuGroup aria-labelledby={undefined}>
          <Action data-action="navigate" keys="Ctrl+P" mac="⌘P">
            Navigate...
          </Action>
          <Action data-action="open" keys="O">
            Open Preset...
          </Action>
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
    <noscript class="px-3 text-sm text-muted-foreground">Changing the design needs JavaScript.</noscript>
    <CardContent class="no-scrollbar min-h-0 flex-1 overflow-x-auto overflow-y-hidden md:overflow-y-auto">
      <FieldGroup class="flex-row gap-2.5 py-px **:data-[slot=field-separator]:-mx-4 **:data-[slot=field-separator]:w-auto md:flex-col md:gap-3.25">
        <StylePicker />
        <Divider />
        <BaseColorPicker />
        <ColorPicker label="Theme" part="theme" />
        <ColorPicker label="Chart Color" part="chartColor" />
        <Divider />
        <FontPicker label="Heading" part="fontHeading" />
        <FontPicker label="Font" part="font" />
        <Divider />
        <IconLibraryPicker />
        <RadiusPicker />
        <Divider />
        <MenuPicker />
        <AccentPicker />
      </FieldGroup>
    </CardContent>
    <CardFooter class="flex min-w-0 gap-2 md:flex-col md:rounded-b-none md:**:[button,a]:w-full">
      <CopyPreset class={plain} />
      <Button variant="outline" data-action="open" class={`${plain} max-w-20 sm:max-w-none`}>
        <span>
          Open<span class="hidden md:inline"> Preset</span>
        </span>
      </Button>
      <Button variant="outline" data-action="shuffle" class={`${plain} max-w-20 sm:max-w-none`}>
        Shuffle
      </Button>
    </CardFooter>
    <CardFooter class="-mt-3 hidden min-w-0 gap-2 md:flex md:flex-col md:**:[button,a]:w-full">
      <Button data-action="code">Get Code</Button>
    </CardFooter>
  </Card>
);
