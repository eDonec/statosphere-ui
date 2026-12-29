import { Button } from "@statosphere/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@statosphere/ui/card";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@statosphere/ui/field";
import { Input } from "@statosphere/ui/input";
import { InputGroup, InputGroupAddon, InputGroupText, InputGroupTextarea } from "@statosphere/ui/input-group";
import { Spinner } from "@statosphere/ui/spinner";

type Errors = { title?: string; description?: string };

const server = async (values: FormData): Promise<Errors> => {
  await new Promise((resolve) => setTimeout(resolve, 1000));
  const title = String(values.get("title"));
  const description = String(values.get("description"));
  const errors: Errors = {};
  if (title.length < 5) errors.title = "Bug title must be at least 5 characters.";
  if (title.length > 32) errors.title = "Bug title must be at most 32 characters.";
  if (description.length < 20) errors.description = "Description must be at least 20 characters.";
  if (description.length > 100) errors.description = "Description must be at most 100 characters.";
  return errors;
};

export default function FormServerDemo() {
  let errors = $state<Errors>({});
  let pending = $state(false);
  let written = $state(0);

  async function send(event: SubmitEvent) {
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement;
    const values = new FormData(form);
    pending = true;
    errors = await server(values);
    pending = false;
    if (Object.keys(errors).length === 0) form.reset();
  }

  return (
    <Card class="w-full max-w-md">
      <CardHeader>
        <CardTitle>Bug Report</CardTitle>
        <CardDescription>Help us improve by reporting bugs you encounter.</CardDescription>
      </CardHeader>
      <CardContent>
        <form id="form-server-demo" novalidate onSubmit={send} onReset={() => (written = 0)}>
          <FieldGroup>
            <Field data-invalid={"title" in errors}>
              <FieldLabel for="form-server-title">Bug Title</FieldLabel>
              <Input
                id="form-server-title"
                name="title"
                disabled={pending}
                aria-invalid={"title" in errors}
                aria-describedby="form-server-title-error"
                placeholder="Login button not working on mobile"
                autocomplete="off"
              />
              <FieldError id="form-server-title-error">{errors.title ?? ""}</FieldError>
            </Field>
            <Field data-invalid={"description" in errors}>
              <FieldLabel for="form-server-description">Description</FieldLabel>
              <InputGroup>
                <InputGroupTextarea
                  id="form-server-description"
                  name="description"
                  disabled={pending}
                  aria-invalid={"description" in errors}
                  aria-describedby="form-server-description-help form-server-description-error"
                  onInput={(event) => (written = event.currentTarget.value.length)}
                  placeholder="I'm having an issue with the login button on mobile."
                  rows={6}
                  class="min-h-24 resize-none"
                />
                <InputGroupAddon align="block-end">
                  <InputGroupText class="tabular-nums">{`${written}/100 characters`}</InputGroupText>
                </InputGroupAddon>
              </InputGroup>
              <FieldDescription id="form-server-description-help">
                Include steps to reproduce, expected behavior, and what actually happened.
              </FieldDescription>
              <FieldError id="form-server-description-error">{errors.description ?? ""}</FieldError>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter>
        <Field orientation="horizontal">
          <Button type="submit" disabled={pending} form="form-server-demo">
            {pending && <Spinner />}
            Submit
          </Button>
        </Field>
      </CardFooter>
    </Card>
  );
}
