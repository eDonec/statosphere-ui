import { Button } from "@statosphere/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@statosphere/ui/card";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@statosphere/ui/field";
import { Input } from "@statosphere/ui/input";

const check = (username: string): string => {
  if (username.length < 3) return "Username must be at least 3 characters.";
  if (username.length > 10) return "Username must be at most 10 characters.";
  return /^[a-zA-Z0-9_]+$/.test(username) ? "" : "Username can only contain letters, numbers, and underscores.";
};

export default function FormStateInput() {
  let username = $state("");
  let tried = $state(false);
  let sent = $state(false);
  const error = $derived(tried ? check(username) : "");

  function send(event: SubmitEvent) {
    event.preventDefault();
    tried = true;
    sent = check(username) === "";
  }

  function reset() {
    username = "";
    tried = false;
    sent = false;
  }

  return (
    <Card class="w-full sm:max-w-md">
      <CardHeader>
        <CardTitle>Profile Settings</CardTitle>
        <CardDescription>Update your profile information below.</CardDescription>
      </CardHeader>
      <CardContent>
        <form id="form-state-input" novalidate onInput={() => (sent = false)} onSubmit={send} onReset={reset}>
          <FieldGroup>
            <Field data-invalid={error !== ""}>
              <FieldLabel for="form-state-username">Username</FieldLabel>
              <Input
                id="form-state-username"
                name="username"
                value={username}
                onInput={(event) => (username = event.currentTarget.value)}
                aria-invalid={error !== ""}
                aria-describedby="form-state-username-help form-state-username-error"
                placeholder="shadcn"
                autocomplete="username"
              />
              <FieldDescription id="form-state-username-help">
                This is your public display name. Must be between 3 and 10 characters. Must only contain letters, numbers, and underscores.
              </FieldDescription>
              <FieldError id="form-state-username-error">{error}</FieldError>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter>
        <Field orientation="horizontal">
          <Button type="reset" variant="outline" form="form-state-input">
            Reset
          </Button>
          <Button type="submit" form="form-state-input">
            {sent ? "Saved" : "Save"}
          </Button>
        </Field>
      </CardFooter>
    </Card>
  );
}
