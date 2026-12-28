import {
  FieldSet,
  FieldLegend,
  FieldGroup,
  Field,
  FieldContent,
  FieldLabel,
  FieldTitle,
  FieldDescription,
  FieldSeparator,
  FieldError,
} from "@statosphere/ui/field";

export default function Page() {
  return (
    <main>
      <FieldSet>
        <FieldLegend>Profile</FieldLegend>
        <FieldGroup>
          <Field orientation="responsive">
            <FieldContent>
              <FieldLabel for="name">Name</FieldLabel>
              <FieldTitle>Name</FieldTitle>
              <FieldDescription>Yours.</FieldDescription>
            </FieldContent>
            <input id="name" />
            <FieldError errors={[{ message: "Too short" }]} />
          </Field>
          <FieldSeparator>Or</FieldSeparator>
        </FieldGroup>
      </FieldSet>
    </main>
  );
}
