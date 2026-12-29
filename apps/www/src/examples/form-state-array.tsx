import { Button } from "@statosphere/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@statosphere/ui/card";
import { Field, FieldContent, FieldDescription, FieldError, FieldGroup, FieldLegend, FieldSet } from "@statosphere/ui/field";
import { XIcon } from "@statosphere/ui/icons/lucide";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@statosphere/ui/input-group";

const check = (address: string): string => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address) ? "" : "Enter a valid email address.");
const first = [
  { id: 1, address: "" },
  { id: 2, address: "" },
];

export default function FormStateArray() {
  let emails = $state(first);
  let next = $state(3);
  let tried = $state(false);
  let sent = $state(false);

  function send(event: SubmitEvent) {
    event.preventDefault();
    tried = true;
    sent = emails.every(({ address }) => check(address) === "");
  }

  function reset() {
    emails = first;
    tried = false;
    sent = false;
  }

  function add() {
    emails = [...emails, { id: next, address: "" }];
    next += 1;
    sent = false;
  }

  function remove(id: number) {
    emails = emails.filter((email) => email.id !== id);
    sent = false;
  }

  return (
    <Card class="w-full sm:max-w-md">
      <CardHeader class="border-b">
        <CardTitle>Contact Emails</CardTitle>
        <CardDescription>Manage your contact email addresses.</CardDescription>
      </CardHeader>
      <CardContent>
        <form id="form-state-array" novalidate onInput={() => (sent = false)} onSubmit={send} onReset={reset}>
          <FieldSet class="gap-4">
            <FieldLegend variant="label">Email Addresses</FieldLegend>
            <FieldDescription>Add up to 5 email addresses where we can contact you.</FieldDescription>
            <FieldGroup class="gap-4">
              {emails.map((email, index) => (
                <Field key={email.id} orientation="horizontal" data-invalid={tried && check(email.address) !== ""}>
                  <FieldContent>
                    <InputGroup>
                      <InputGroupInput
                        name="emails"
                        type="email"
                        aria-label={`Email ${index + 1}`}
                        value={email.address}
                        onInput={(event) => {
                          const address = event.currentTarget.value;
                          emails = emails.map((other) => (other.id === email.id ? { ...other, address } : other));
                        }}
                        aria-invalid={tried && check(email.address) !== ""}
                        placeholder="name@example.com"
                        autocomplete="email"
                      />
                      <InputGroupAddon align="inline-end" hidden={emails.length === 1}>
                        <InputGroupButton
                          size="icon-xs"
                          aria-label={`Remove email ${index + 1}`}
                          onClick={() => remove(email.id)}
                        >
                          <XIcon />
                        </InputGroupButton>
                      </InputGroupAddon>
                    </InputGroup>
                    <FieldError>{tried ? check(email.address) : ""}</FieldError>
                  </FieldContent>
                </Field>
              ))}
              <Button variant="outline" size="sm" disabled={emails.length >= 5} onClick={add}>
                Add Email Address
              </Button>
            </FieldGroup>
          </FieldSet>
        </form>
      </CardContent>
      <CardFooter class="border-t">
        <Field orientation="horizontal">
          <Button type="reset" variant="outline" form="form-state-array">
            Reset
          </Button>
          <Button type="submit" form="form-state-array">
            {sent ? "Saved" : "Save"}
          </Button>
        </Field>
      </CardFooter>
    </Card>
  );
}
