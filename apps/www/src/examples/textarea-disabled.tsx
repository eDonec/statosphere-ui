import { Field, FieldLabel } from "@statosphere/ui/field";
import { Textarea } from "@statosphere/ui/textarea";

export default function TextareaDisabled() {
  return (
    <Field data-disabled>
      <FieldLabel for="textarea-disabled">Message</FieldLabel>
      <Textarea id="textarea-disabled" placeholder="Type your message here." disabled />
    </Field>
  );
}
