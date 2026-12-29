import { Button } from "@statosphere/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@statosphere/ui/card";
import { Field, FieldContent, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@statosphere/ui/field";
import { Switch } from "@statosphere/ui/switch";

const check = (twoFactor: boolean): string => (twoFactor ? "" : "It is highly recommended to enable two-factor authentication.");

export default function FormStateSwitch() {
  let twoFactor = $state(false);
  let tried = $state(false);
  let sent = $state(false);
  const error = $derived(tried ? check(twoFactor) : "");

  function send(event: SubmitEvent) {
    event.preventDefault();
    tried = true;
    sent = check(twoFactor) === "";
  }

  function reset() {
    twoFactor = false;
    tried = false;
    sent = false;
  }

  return (
    <Card class="w-full sm:max-w-md">
      <CardHeader>
        <CardTitle>Security Settings</CardTitle>
        <CardDescription>Manage your account security preferences.</CardDescription>
      </CardHeader>
      <CardContent>
        <form id="form-state-switch" novalidate onInput={() => (sent = false)} onSubmit={send} onReset={reset}>
          <FieldGroup>
            <Field orientation="horizontal" data-invalid={error !== ""}>
              <FieldContent>
                <FieldLabel for="form-state-two-factor">Multi-factor authentication</FieldLabel>
                <FieldDescription>Enable multi-factor authentication to secure your account.</FieldDescription>
                <FieldError id="form-state-two-factor-error">{error}</FieldError>
              </FieldContent>
              <Switch
                id="form-state-two-factor"
                name="twoFactor"
                checked={twoFactor}
                onCheckedChange={(checked) => (twoFactor = checked)}
                aria-invalid={error !== ""}
                aria-describedby="form-state-two-factor-error"
              />
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter>
        <Field orientation="horizontal">
          <Button type="reset" variant="outline" form="form-state-switch">
            Reset
          </Button>
          <Button type="submit" form="form-state-switch">
            {sent ? "Saved" : "Save"}
          </Button>
        </Field>
      </CardFooter>
    </Card>
  );
}
