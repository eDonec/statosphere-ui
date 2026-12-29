import { Button } from "@statosphere/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@statosphere/ui/card";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@statosphere/ui/field";
import { Input } from "@statosphere/ui/input";
import { InputGroup, InputGroupAddon, InputGroupText, InputGroupTextarea } from "@statosphere/ui/input-group";

const checkTitle = (title: string): string =>
  title.length < 5 ? "Bug title must be at least 5 characters." : title.length > 32 ? "Bug title must be at most 32 characters." : "";

const checkDescription = (description: string): string =>
  description.length < 20 ? "Description must be at least 20 characters." : description.length > 100 ? "Description must be at most 100 characters." : "";

export default function FormStateDemo() {
  let title = $state("");
  let description = $state("");
  let tried = $state(false);
  let sent = $state(false);
  const titleError = $derived(tried ? checkTitle(title) : "");
  const descriptionError = $derived(tried ? checkDescription(description) : "");

  function send(event: SubmitEvent) {
    event.preventDefault();
    tried = true;
    sent = checkTitle(title) === "" && checkDescription(description) === "";
  }

  function reset() {
    title = "";
    description = "";
    tried = false;
    sent = false;
  }

  return (
    <Card class="w-full sm:max-w-md">
      <CardHeader>
        <CardTitle>Bug Report</CardTitle>
        <CardDescription>Help us improve by reporting bugs you encounter.</CardDescription>
      </CardHeader>
      <CardContent>
        <form id="form-state-demo" novalidate onInput={() => (sent = false)} onSubmit={send} onReset={reset}>
          <FieldGroup>
            <Field data-invalid={titleError !== ""}>
              <FieldLabel for="form-state-title">Bug Title</FieldLabel>
              <Input
                id="form-state-title"
                name="title"
                value={title}
                onInput={(event) => (title = event.currentTarget.value)}
                aria-invalid={titleError !== ""}
                aria-describedby="form-state-title-error"
                placeholder="Login button not working on mobile"
                autocomplete="off"
              />
              <FieldError id="form-state-title-error">{titleError}</FieldError>
            </Field>
            <Field data-invalid={descriptionError !== ""}>
              <FieldLabel for="form-state-description">Description</FieldLabel>
              <InputGroup>
                <InputGroupTextarea
                  id="form-state-description"
                  name="description"
                  autocomplete="off"
                  onInput={(event) => (description = event.currentTarget.value)}
                  aria-invalid={descriptionError !== ""}
                  aria-describedby="form-state-description-help form-state-description-error"
                  placeholder="I'm having an issue with the login button on mobile."
                  rows={6}
                  class="min-h-24 resize-none"
                />
                <InputGroupAddon align="block-end">
                  <InputGroupText class="tabular-nums">{`${description.length}/100 characters`}</InputGroupText>
                </InputGroupAddon>
              </InputGroup>
              <FieldDescription id="form-state-description-help">
                Include steps to reproduce, expected behavior, and what actually happened.
              </FieldDescription>
              <FieldError id="form-state-description-error">{descriptionError}</FieldError>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter>
        <Field orientation="horizontal">
          <Button type="reset" variant="outline" form="form-state-demo">
            Reset
          </Button>
          <Button type="submit" form="form-state-demo">
            {sent ? "Submitted" : "Submit"}
          </Button>
        </Field>
      </CardFooter>
    </Card>
  );
}
