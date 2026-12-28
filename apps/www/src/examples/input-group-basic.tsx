import { Field, FieldGroup, FieldLabel } from "@statosphere/ui/field";
import { Input } from "@statosphere/ui/input";
import { InputGroup, InputGroupInput } from "@statosphere/ui/input-group";

export default function InputGroupBasic() {
  return (
    <FieldGroup>
      <Field>
        <FieldLabel for="input-default-01">Default (No Input Group)</FieldLabel>
        <Input placeholder="Placeholder" id="input-default-01" />
      </Field>
      <Field>
        <FieldLabel for="input-group-02">Input Group</FieldLabel>
        <InputGroup>
          <InputGroupInput id="input-group-02" placeholder="Placeholder" />
        </InputGroup>
      </Field>
      <Field data-disabled="true">
        <FieldLabel for="input-disabled-03">Disabled</FieldLabel>
        <InputGroup>
          <InputGroupInput id="input-disabled-03" placeholder="This field is disabled" disabled />
        </InputGroup>
      </Field>
      <Field data-invalid="true">
        <FieldLabel for="input-invalid-04">Invalid</FieldLabel>
        <InputGroup>
          <InputGroupInput id="input-invalid-04" placeholder="This field is invalid" aria-invalid="true" />
        </InputGroup>
      </Field>
    </FieldGroup>
  );
}
