import { Field, FieldLabel } from "@statosphere/ui/field";
import { Switch } from "@statosphere/ui/switch";

export default function SwitchDisabled() {
  return (
    <Field orientation="horizontal" data-disabled class="w-fit">
      <Switch id="switch-disabled-unchecked" disabled />
      <FieldLabel for="switch-disabled-unchecked">Disabled</FieldLabel>
    </Field>
  );
}
