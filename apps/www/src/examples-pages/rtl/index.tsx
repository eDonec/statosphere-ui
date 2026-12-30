import { DirectionProvider } from "@statosphere/ui/direction";
import { FieldSeparator } from "@statosphere/ui/field";
import { AppearanceSettings } from "./appearance-settings";
import { ButtonGroupDemo } from "./button-group-demo";
import { ButtonGroupInputGroup } from "./button-group-input-group";
import { ButtonGroupNested } from "./button-group-nested";
import { ButtonGroupPopover } from "./button-group-popover";
import { EmptyAvatarGroup } from "./empty-avatar-group";
import { FieldCheckbox } from "./field-checkbox";
import { FieldDemo } from "./field-demo";
import { FieldHear } from "./field-hear";
import { FieldSlider } from "./field-slider";
import { InputGroupButtonExample } from "./input-group-button";
import { InputGroupDemo } from "./input-group-demo";
import { ItemDemo } from "./item-demo";
import { NotionPromptForm } from "./notion-prompt-form";
import { SpinnerBadge } from "./spinner-badge";
import { SpinnerEmpty } from "./spinner-empty";

const column = "flex flex-col gap-6 *:[div]:w-full *:[div]:max-w-full";

const Board = () => (
  <div class="grid gap-8 p-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 xl:gap-6 2xl:gap-8">
    <div class={column}>
      <FieldDemo />
    </div>
    <div class={column}>
      <EmptyAvatarGroup />
      <SpinnerBadge />
      <ButtonGroupInputGroup />
      <FieldSlider />
      <InputGroupDemo />
    </div>
    <div class={column}>
      <InputGroupButtonExample />
      <ItemDemo />
      <FieldSeparator class="my-4">إعدادات المظهر</FieldSeparator>
      <AppearanceSettings />
    </div>
    <div class={`order-first lg:hidden xl:order-last xl:flex ${column}`}>
      <NotionPromptForm />
      <ButtonGroupDemo />
      <FieldCheckbox />
      <div class="flex justify-between gap-4">
        <ButtonGroupNested />
        <ButtonGroupPopover />
      </div>
      <FieldHear />
      <SpinnerEmpty />
    </div>
  </div>
);

export function RtlComponents() {
  return (
    <div class="style-nova" data-slot="rtl-components" dir="rtl" lang="ar" data-lang="ar">
      <DirectionProvider direction="rtl">
        <Board />
      </DirectionProvider>
    </div>
  );
}
