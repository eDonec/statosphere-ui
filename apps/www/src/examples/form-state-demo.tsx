import { Button } from "@statosphere/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@statosphere/ui/card";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@statosphere/ui/field";
import { Input } from "@statosphere/ui/input";
import { Textarea } from "@statosphere/ui/textarea";

const checkTitle = (title: string): string =>
  title.length < 5 ? "Bug title must be at least 5 characters." : title.length > 32 ? "Bug title must be at most 32 characters." : "";

const checkDescription = (description: string): string =>
  description.length < 20
    ? "Description must be at least 20 characters."
    : description.length > 100
      ? "Description must be at most 100 characters."
      : "";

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
        <form id="form-state-demo" novalidate onSubmit={send}>
          <FieldGroup>
            <Field data-invalid={titleError !== ""}>
              <FieldLabel for="form-state-title">Bug Title</FieldLabel>
              <Input
                id="form-state-title"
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
              <Textarea
                id="form-state-description"
                value={description}
                onInput={(event) => (description = event.currentTarget.value)}
                aria-invalid={descriptionError !== ""}
                aria-describedby="form-state-count form-state-description-error"
                placeholder="I'm having an issue with the login button on mobile."
                rows={6}
                class="min-h-24 resize-none"
              />
              <FieldDescription id="form-state-count">{description.length} of 100 characters</FieldDescription>
              <FieldError id="form-state-description-error">{descriptionError}</FieldError>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter>
        <Field orientation="horizontal">
          <Button variant="outline" onClick={reset}>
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
