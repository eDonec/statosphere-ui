import { InfoIcon } from "@statosphere/ui/icons/lucide";

import { Field, FieldLabel } from "@statosphere/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@statosphere/ui/input-group";

export default function InputInputGroup() {
  return (
    <Field>
      <FieldLabel for="input-group-url">Website URL</FieldLabel>
      <InputGroup>
        <InputGroupInput id="input-group-url" placeholder="example.com" />
        <InputGroupAddon>
          <InputGroupText>https://</InputGroupText>
        </InputGroupAddon>
        <InputGroupAddon align="inline-end">
          <InfoIcon />
        </InputGroupAddon>
      </InputGroup>
    </Field>
  );
}
