import { Button } from "@statosphere/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@statosphere/ui/card";
import { Checkbox } from "@statosphere/ui/checkbox";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSeparator, FieldSet } from "@statosphere/ui/field";

const options = [
  { id: "push", label: "Push notifications" },
  { id: "email", label: "Email notifications" },
];

const check = (tasks: string[]): string => (tasks.length > 0 ? "" : "Please select at least one notification type.");

export default function FormStateCheckbox() {
  let tasks = $state<string[]>([]);
  let tried = $state(false);
  let sent = $state(false);
  const error = $derived(tried ? check(tasks) : "");

  function send(event: SubmitEvent) {
    event.preventDefault();
    tried = true;
    sent = check(tasks) === "";
  }

  function reset() {
    tasks = [];
    tried = false;
    sent = false;
  }

  return (
    <Card class="w-full sm:max-w-md">
      <CardHeader>
        <CardTitle>Notifications</CardTitle>
        <CardDescription>Manage your notification preferences.</CardDescription>
      </CardHeader>
      <CardContent>
        <form id="form-state-checkbox" novalidate onInput={() => (sent = false)} onSubmit={send} onReset={reset}>
          <FieldGroup>
            <FieldSet>
              <FieldLegend variant="label">Responses</FieldLegend>
              <FieldDescription>Get notified for requests that take time, like research or image generation.</FieldDescription>
              <FieldGroup data-slot="checkbox-group">
                <Field orientation="horizontal">
                  <Checkbox id="form-state-responses" name="responses" defaultChecked disabled />
                  <FieldLabel for="form-state-responses" class="font-normal">
                    Push notifications
                  </FieldLabel>
                </Field>
              </FieldGroup>
            </FieldSet>
            <FieldSeparator />
            <FieldGroup>
              <FieldSet data-invalid={error !== ""}>
                <FieldLegend variant="label">Tasks</FieldLegend>
                <FieldDescription>Get notified when tasks you&apos;ve created have updates.</FieldDescription>
                <FieldGroup data-slot="checkbox-group">
                  {options.map((option) => (
                    <Field orientation="horizontal" data-invalid={error !== ""}>
                      <Checkbox
                        id={`form-state-task-${option.id}`}
                        name="tasks"
                        value={option.id}
                        checked={tasks.includes(option.id)}
                        onCheckedChange={(checked) => (tasks = checked ? [...tasks, option.id] : tasks.filter((task) => task !== option.id))}
                        aria-invalid={error !== ""}
                        aria-describedby="form-state-tasks-error"
                      />
                      <FieldLabel for={`form-state-task-${option.id}`} class="font-normal">
                        {option.label}
                      </FieldLabel>
                    </Field>
                  ))}
                </FieldGroup>
              </FieldSet>
              <FieldError id="form-state-tasks-error">{error}</FieldError>
            </FieldGroup>
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter>
        <Field orientation="horizontal">
          <Button type="reset" variant="outline" form="form-state-checkbox">
            Reset
          </Button>
          <Button type="submit" form="form-state-checkbox">
            {sent ? "Saved" : "Save"}
          </Button>
        </Field>
      </CardFooter>
    </Card>
  );
}
