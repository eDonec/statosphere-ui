import { Button } from "@statosphere/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@statosphere/ui/card";
import { Checkbox } from "@statosphere/ui/checkbox";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
} from "@statosphere/ui/field";
import { RadioGroup, RadioGroupItem } from "@statosphere/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@statosphere/ui/select";
import { Switch } from "@statosphere/ui/switch";

const periods = [
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
];

const plans = [
  { id: "basic", title: "Basic", description: "For individuals and small teams" },
  { id: "pro", title: "Pro", description: "For businesses with higher demands" },
];

const addons = [
  { id: "analytics", title: "Analytics", description: "Advanced analytics and reporting" },
  { id: "backup", title: "Backup", description: "Automated daily backups" },
  { id: "support", title: "Priority Support", description: "24/7 premium customer support" },
];

const checkPeriod = (period: string): string => (period === "" ? "Please select a billing period" : "");
const checkAddons = (chosen: string[]): string => (chosen.length === 0 ? "Please select at least one add-on" : "");

export default function FormStateComplex() {
  let plan = $state("basic");
  let period = $state("");
  let chosen = $state<string[]>([]);
  let emails = $state(false);
  let tried = $state(false);
  let sent = $state(false);
  const periodError = $derived(tried ? checkPeriod(period) : "");
  const addonsError = $derived(tried ? checkAddons(chosen) : "");

  function send(event: SubmitEvent) {
    event.preventDefault();
    tried = true;
    sent = checkPeriod(period) === "" && checkAddons(chosen) === "";
  }

  function reset() {
    plan = "basic";
    period = "";
    chosen = [];
    emails = false;
    tried = false;
    sent = false;
  }

  return (
    <Card class="w-full max-w-sm">
      <CardHeader class="border-b">
        <CardTitle>You&apos;re almost there!</CardTitle>
        <CardDescription>Choose your subscription plan and billing period.</CardDescription>
      </CardHeader>
      <CardContent>
        <form id="form-state-complex" novalidate onInput={() => (sent = false)} onSubmit={send} onReset={reset}>
          <FieldGroup>
            <FieldSet>
              <FieldLegend variant="label">Subscription Plan</FieldLegend>
              <FieldDescription>Choose your subscription plan.</FieldDescription>
              <RadioGroup name="plan" value={plan} onValueChange={(value) => (plan = value)}>
                {plans.map((option) => (
                  <FieldLabel for={`form-state-complex-${option.id}`}>
                    <Field orientation="horizontal">
                      <FieldContent>
                        <FieldTitle>{option.title}</FieldTitle>
                        <FieldDescription>{option.description}</FieldDescription>
                      </FieldContent>
                      <RadioGroupItem value={option.id} id={`form-state-complex-${option.id}`} />
                    </Field>
                  </FieldLabel>
                ))}
              </RadioGroup>
            </FieldSet>
            <FieldSeparator />
            <Field data-invalid={periodError !== ""}>
              <FieldLabel for="form-state-complex-period">Billing Period</FieldLabel>
              <Select items={periods} name="billingPeriod" value={period} onValueChange={(value) => (period = value ?? "")}>
                <SelectTrigger id="form-state-complex-period" aria-invalid={periodError !== ""} aria-describedby="form-state-complex-period-error">
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  {periods.map((item) => (
                    <SelectItem value={item.value}>{item.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldDescription>Choose how often you want to be billed.</FieldDescription>
              <FieldError id="form-state-complex-period-error">{periodError}</FieldError>
            </Field>
            <FieldSeparator />
            <FieldSet>
              <FieldLegend>Add-ons</FieldLegend>
              <FieldDescription>Select additional features you&apos;d like to include.</FieldDescription>
              <FieldGroup data-slot="checkbox-group">
                {addons.map((addon) => (
                  <Field orientation="horizontal" data-invalid={addonsError !== ""}>
                    <Checkbox
                      id={`form-state-complex-${addon.id}`}
                      name="addons"
                      value={addon.id}
                      aria-invalid={addonsError !== ""}
                      aria-describedby="form-state-complex-addons-error"
                      checked={chosen.includes(addon.id)}
                      onCheckedChange={(checked) => (chosen = checked ? [...chosen, addon.id] : chosen.filter((id) => id !== addon.id))}
                    />
                    <FieldContent>
                      <FieldLabel for={`form-state-complex-${addon.id}`}>{addon.title}</FieldLabel>
                      <FieldDescription>{addon.description}</FieldDescription>
                    </FieldContent>
                  </Field>
                ))}
              </FieldGroup>
              <FieldError id="form-state-complex-addons-error">{addonsError}</FieldError>
            </FieldSet>
            <FieldSeparator />
            <Field orientation="horizontal">
              <FieldContent>
                <FieldLabel for="form-state-complex-emails">Email Notifications</FieldLabel>
                <FieldDescription>Receive email updates about your subscription</FieldDescription>
              </FieldContent>
              <Switch id="form-state-complex-emails" name="emailNotifications" checked={emails} onCheckedChange={(checked) => (emails = checked)} />
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter class="border-t">
        <Field>
          <Button type="submit" form="form-state-complex">
            {sent ? "Preferences Saved" : "Save Preferences"}
          </Button>
          <Button type="reset" variant="outline" form="form-state-complex">
            Reset
          </Button>
        </Field>
      </CardFooter>
    </Card>
  );
}
