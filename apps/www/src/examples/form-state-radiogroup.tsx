import { Button } from "@statosphere/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@statosphere/ui/card";
import { Field, FieldContent, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet, FieldTitle } from "@statosphere/ui/field";
import { RadioGroup, RadioGroupItem } from "@statosphere/ui/radio-group";

const plans = [
  { id: "starter", title: "Starter (100K tokens/month)", description: "For everyday use with basic features." },
  { id: "pro", title: "Pro (1M tokens/month)", description: "For advanced AI usage with more features." },
  { id: "enterprise", title: "Enterprise (Unlimited tokens)", description: "For large teams and heavy usage." },
];

const check = (plan: string): string => (plan === "" ? "You must select a subscription plan to continue." : "");

export default function FormStateRadiogroup() {
  let plan = $state("");
  let tried = $state(false);
  let sent = $state(false);
  const error = $derived(tried ? check(plan) : "");

  function send(event: SubmitEvent) {
    event.preventDefault();
    tried = true;
    sent = check(plan) === "";
  }

  function reset() {
    plan = "";
    tried = false;
    sent = false;
  }

  return (
    <Card class="w-full sm:max-w-md">
      <CardHeader>
        <CardTitle>Subscription Plan</CardTitle>
        <CardDescription>See pricing and features for each plan.</CardDescription>
      </CardHeader>
      <CardContent>
        <form id="form-state-radiogroup" novalidate onInput={() => (sent = false)} onSubmit={send} onReset={reset}>
          <FieldGroup>
            <FieldSet data-invalid={error !== ""}>
              <FieldLegend>Plan</FieldLegend>
              <FieldDescription>You can upgrade or downgrade your plan at any time.</FieldDescription>
              <RadioGroup
                name="plan"
                value={plan}
                onValueChange={(value) => (plan = value)}
                aria-invalid={error !== ""}
                aria-describedby="form-state-plan-error"
              >
                {plans.map((option) => (
                  <FieldLabel for={`form-state-plan-${option.id}`}>
                    <Field orientation="horizontal" data-invalid={error !== ""}>
                      <FieldContent>
                        <FieldTitle>{option.title}</FieldTitle>
                        <FieldDescription>{option.description}</FieldDescription>
                      </FieldContent>
                      <RadioGroupItem value={option.id} id={`form-state-plan-${option.id}`} aria-invalid={error !== ""} />
                    </Field>
                  </FieldLabel>
                ))}
              </RadioGroup>
              <FieldError id="form-state-plan-error">{error}</FieldError>
            </FieldSet>
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter>
        <Field orientation="horizontal">
          <Button type="reset" variant="outline" form="form-state-radiogroup">
            Reset
          </Button>
          <Button type="submit" form="form-state-radiogroup">
            {sent ? "Saved" : "Save"}
          </Button>
        </Field>
      </CardFooter>
    </Card>
  );
}
