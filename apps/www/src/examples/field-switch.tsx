import { Field, FieldLabel } from "@statosphere/ui/field";
import { Switch } from "@statosphere/ui/switch";

export default function FieldSwitch() {
  return (
    <Field orientation="horizontal" class="w-fit">
      <FieldLabel for="2fa">Multi-factor authentication</FieldLabel>
      <Switch id="2fa" />
    </Field>
  );
}
