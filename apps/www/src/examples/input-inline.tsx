import { Button } from "@statosphere/ui/button";
import { Field } from "@statosphere/ui/field";
import { Input } from "@statosphere/ui/input";

export default function InputInline() {
  return (
    <Field orientation="horizontal">
      <Input type="search" placeholder="Search..." />
      <Button>Search</Button>
    </Field>
  );
}
