import { Button } from "@statosphere/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@statosphere/ui/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "@statosphere/ui/field";
import { CheckIcon } from "@statosphere/ui/icons/lucide";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@statosphere/ui/input-group";
import { Progress } from "@statosphere/ui/progress";

const requirements = [
  { pattern: ".{8}", label: "At least 8 characters", message: "Password must be at least 8 characters" },
  { pattern: "[a-z]", label: "One lowercase letter", message: "Password must contain at least one lowercase letter" },
  { pattern: "[A-Z]", label: "One uppercase letter", message: "Password must contain at least one uppercase letter" },
  { pattern: "\\d", label: "One number", message: "Password must contain at least one number" },
  { pattern: '[!@#$%^&*(),.?":{}|<>]', label: "One special character", message: "Password must contain at least one special character" },
];

const meets = (password: string, pattern: string): boolean => new RegExp(pattern).test(password);
const missing = (password: string) => requirements.filter(({ pattern }) => !meets(password, pattern));

export default function FormStatePassword() {
  let password = $state("");
  let tried = $state(false);
  let sent = $state(false);
  const met = $derived(requirements.length - missing(password).length);
  const error = $derived(tried ? (missing(password)[0]?.message ?? "") : "");

  function send(event: SubmitEvent) {
    event.preventDefault();
    tried = true;
    sent = missing(password).length === 0;
  }

  function reset() {
    password = "";
    tried = false;
    sent = false;
  }

  return (
    <Card class="w-full sm:max-w-md">
      <CardHeader class="border-b">
        <CardTitle>Create Password</CardTitle>
        <CardDescription>Choose a strong password to secure your account.</CardDescription>
      </CardHeader>
      <CardContent>
        <form id="form-state-password" novalidate onInput={() => (sent = false)} onSubmit={send} onReset={reset}>
          <FieldGroup>
            <Field data-invalid={error !== ""}>
              <FieldLabel for="form-state-password-input">Password</FieldLabel>
              <InputGroup>
                <InputGroupInput
                  id="form-state-password-input"
                  name="password"
                  type="password"
                  value={password}
                  onInput={(event) => (password = event.currentTarget.value)}
                  placeholder="Enter your password"
                  aria-invalid={error !== ""}
                  aria-describedby="form-state-password-error"
                  autocomplete="new-password"
                />
                <InputGroupAddon align="inline-end">
                  <span data-met={met === requirements.length} class="text-muted-foreground data-met:text-green-500">
                    <CheckIcon />
                  </span>
                </InputGroupAddon>
              </InputGroup>
              <div
                data-strength={met === 0 ? "none" : met <= 2 ? "weak" : met <= 4 ? "fair" : "strong"}
                class="group/strength space-y-2"
              >
                <Progress
                  aria-label="Password strength"
                  value={(met / requirements.length) * 100}
                  class="group-data-[strength=fair]/strength:**:data-[slot=progress-indicator]:bg-yellow-500 group-data-[strength=strong]/strength:**:data-[slot=progress-indicator]:bg-green-500 group-data-[strength=weak]/strength:**:data-[slot=progress-indicator]:bg-red-500"
                />
                <div class="space-y-1.5">
                  {requirements.map(({ pattern, label }) => (
                    <div
                      data-met={meets(password, pattern)}
                      class="group/requirement flex items-center gap-2 text-sm text-muted-foreground data-met:text-foreground"
                    >
                      <CheckIcon class="size-4 group-data-met/requirement:text-green-500" />
                      <span>{label}</span>
                    </div>
                  ))}
                </div>
              </div>
              <FieldError id="form-state-password-error">{error}</FieldError>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter class="border-t">
        <Field>
          <Button type="submit" form="form-state-password">
            {sent ? "Password Created" : "Create Password"}
          </Button>
          <Button type="reset" variant="outline" form="form-state-password">
            Reset
          </Button>
        </Field>
      </CardFooter>
    </Card>
  );
}
