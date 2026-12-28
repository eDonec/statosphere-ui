import { ExternalLinkIcon, MailIcon } from "@statosphere/ui/icons/lucide";

import { Button } from "@statosphere/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@statosphere/ui/card";
import { Field, FieldGroup, FieldLabel } from "@statosphere/ui/field";
import { Input } from "@statosphere/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "@statosphere/ui/input-group";

export default function InputGroupInCard() {
  return (
    <Card class="w-full">
      <CardHeader>
        <CardTitle>Card with Input Group</CardTitle>
        <CardDescription>This is a card with an input group.</CardDescription>
      </CardHeader>
      <CardContent>
        <FieldGroup>
          <Field>
            <FieldLabel for="email-input">Email Address</FieldLabel>
            <InputGroup>
              <InputGroupInput id="email-input" type="email" placeholder="you@example.com" />
              <InputGroupAddon align="inline-end">
                <MailIcon />
              </InputGroupAddon>
            </InputGroup>
          </Field>
          <Field>
            <FieldLabel for="website-input">Website URL</FieldLabel>
            <InputGroup>
              <InputGroupAddon>
                <InputGroupText>https://</InputGroupText>
              </InputGroupAddon>
              <InputGroupInput id="website-input" placeholder="example.com" />
              <InputGroupAddon align="inline-end">
                <ExternalLinkIcon />
              </InputGroupAddon>
            </InputGroup>
          </Field>
          <Field>
            <FieldLabel for="feedback-textarea">Feedback & Comments</FieldLabel>
            <InputGroup>
              <InputGroupTextarea id="feedback-textarea" placeholder="Share your thoughts..." class="min-h-[100px]" />
              <InputGroupAddon align="block-end">
                <InputGroupText>0/500 characters</InputGroupText>
              </InputGroupAddon>
            </InputGroup>
          </Field>
        </FieldGroup>
      </CardContent>
      <CardFooter class="justify-end gap-2">
        <Button variant="outline">Cancel</Button>
        <Button>Submit</Button>
      </CardFooter>
    </Card>
  );
}
