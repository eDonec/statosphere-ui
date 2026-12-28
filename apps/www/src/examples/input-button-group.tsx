import { Button } from "@statosphere/ui/button";
import { ButtonGroup } from "@statosphere/ui/button-group";
import { Field, FieldLabel } from "@statosphere/ui/field";
import { Input } from "@statosphere/ui/input";

export default function InputButtonGroup() {
  return (
    <Field>
      <FieldLabel for="input-button-group">Search</FieldLabel>
      <ButtonGroup>
        <Input id="input-button-group" placeholder="Type to search..." />
        <Button variant="outline">Search</Button>
      </ButtonGroup>
    </Field>
  );
}
