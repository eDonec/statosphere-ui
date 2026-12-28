import * as v from "valibot";
import { Button } from "@statosphere/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@statosphere/ui/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "@statosphere/ui/field";
import { Input } from "@statosphere/ui/input";
import { Textarea } from "@statosphere/ui/textarea";

const bugReport = v.object({
  title: v.pipe(
    v.string(),
    v.minLength(5, "Bug title must be at least 5 characters."),
    v.maxLength(32, "Bug title must be at most 32 characters."),
  ),
  description: v.pipe(
    v.string(),
    v.minLength(20, "Description must be at least 20 characters."),
    v.maxLength(100, "Description must be at most 100 characters."),
  ),
});

const problems = (form: HTMLFormElement): Record<string, string> => {
  const { issues = [] } = v.safeParse(bugReport, Object.fromEntries(new FormData(form)));
  return Object.fromEntries(issues.map((issue) => [v.getDotPath(issue) ?? "", issue.message]));
};

export default function FormSchemaDemo() {
  let errors = $state<Record<string, string>>({});
  let sent = $state(false);

  function send(event: SubmitEvent) {
    event.preventDefault();
    errors = problems(event.currentTarget as HTMLFormElement);
    sent = Object.keys(errors).length === 0;
  }

  function reset() {
    errors = {};
    sent = false;
  }

  return (
    <Card class="w-full sm:max-w-md">
      <CardHeader>
        <CardTitle>Bug Report</CardTitle>
        <CardDescription>Help us improve by reporting bugs you encounter.</CardDescription>
      </CardHeader>
      <CardContent>
        <form id="form-schema-demo" novalidate onSubmit={send} onReset={reset}>
          <FieldGroup>
            <Field data-invalid={"title" in errors}>
              <FieldLabel for="form-schema-title">Bug Title</FieldLabel>
              <Input
                id="form-schema-title"
                name="title"
                aria-invalid={"title" in errors}
                aria-describedby="form-schema-title-error"
                placeholder="Login button not working on mobile"
                autocomplete="off"
              />
              <FieldError id="form-schema-title-error">{errors["title"] ?? ""}</FieldError>
            </Field>
            <Field data-invalid={"description" in errors}>
              <FieldLabel for="form-schema-description">Description</FieldLabel>
              <Textarea
                id="form-schema-description"
                name="description"
                aria-invalid={"description" in errors}
                aria-describedby="form-schema-description-error"
                placeholder="I'm having an issue with the login button on mobile."
                rows={6}
                class="min-h-24 resize-none"
              />
              <FieldError id="form-schema-description-error">{errors["description"] ?? ""}</FieldError>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter>
        <Field orientation="horizontal">
          <Button type="reset" variant="outline" form="form-schema-demo">
            Reset
          </Button>
          <Button type="submit" form="form-schema-demo">
            {sent ? "Submitted" : "Submit"}
          </Button>
        </Field>
      </CardFooter>
    </Card>
  );
}
