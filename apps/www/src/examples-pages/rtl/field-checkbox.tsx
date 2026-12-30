import { Checkbox } from "@statosphere/ui/checkbox";
import { Field, FieldLabel } from "@statosphere/ui/field";

export function FieldCheckbox() {
  return (
    <div dir="rtl">
      <FieldLabel for="checkbox-demo-rtl">
        <Field orientation="horizontal">
          <Checkbox id="checkbox-demo-rtl" defaultChecked />
          <FieldLabel for="checkbox-demo-rtl" class="line-clamp-1">
            أوافق على الشروط والأحكام
          </FieldLabel>
        </Field>
      </FieldLabel>
    </div>
  );
}
