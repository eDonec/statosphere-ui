import { Button } from "@statosphere/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@statosphere/ui/card";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@statosphere/ui/field";
import { Textarea } from "@statosphere/ui/textarea";

const check = (about: string): string =>
  about.length < 10 ? "Please provide at least 10 characters." : about.length > 200 ? "Please keep it under 200 characters." : "";

export default function FormStateTextarea() {
  let about = $state("");
  let tried = $state(false);
  let sent = $state(false);
  const error = $derived(tried ? check(about) : "");

  function send(event: SubmitEvent) {
    event.preventDefault();
    tried = true;
    sent = check(about) === "";
  }

  function reset() {
    about = "";
    tried = false;
    sent = false;
  }

  return (
    <Card class="w-full sm:max-w-md">
      <CardHeader>
        <CardTitle>Personalization</CardTitle>
        <CardDescription>Customize your experience by telling us more about yourself.</CardDescription>
      </CardHeader>
      <CardContent>
        <form id="form-state-textarea" novalidate onInput={() => (sent = false)} onSubmit={send} onReset={reset}>
          <FieldGroup>
            <Field data-invalid={error !== ""}>
              <FieldLabel for="form-state-about">More about you</FieldLabel>
              <Textarea
                id="form-state-about"
                name="about"
                autocomplete="off"
                onInput={(event) => (about = event.currentTarget.value)}
                aria-invalid={error !== ""}
                aria-describedby="form-state-about-help form-state-about-error"
                placeholder="I'm a software engineer..."
                class="min-h-[120px]"
              />
              <FieldDescription id="form-state-about-help">
                Tell us more about yourself. This will be used to help us personalize your experience.
              </FieldDescription>
              <FieldError id="form-state-about-error">{error}</FieldError>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter>
        <Field orientation="horizontal">
          <Button type="reset" variant="outline" form="form-state-textarea">
            Reset
          </Button>
          <Button type="submit" form="form-state-textarea">
            {sent ? "Saved" : "Save"}
          </Button>
        </Field>
      </CardFooter>
    </Card>
  );
}
