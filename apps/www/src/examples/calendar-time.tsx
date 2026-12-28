import { Clock2Icon } from "@statosphere/ui/icons/lucide";
import { Calendar } from "@statosphere/ui/calendar";
import { Card, CardContent, CardFooter } from "@statosphere/ui/card";
import { Field, FieldGroup, FieldLabel } from "@statosphere/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@statosphere/ui/input-group";

const plain = "appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none";

export default () => (
  <Card size="sm" class="mx-auto w-fit">
    <CardContent>
      <Calendar mode="single" selected="XXXX-XX-12" class="p-0" />
    </CardContent>
    <CardFooter class="border-t bg-card">
      <FieldGroup>
        <Field>
          <FieldLabel for="time-from">Start Time</FieldLabel>
          <InputGroup>
            <InputGroupInput id="time-from" type="time" step="1" value="10:30:00" class={plain} />
            <InputGroupAddon>
              <Clock2Icon class="text-muted-foreground" />
            </InputGroupAddon>
          </InputGroup>
        </Field>
        <Field>
          <FieldLabel for="time-to">End Time</FieldLabel>
          <InputGroup>
            <InputGroupInput id="time-to" type="time" step="1" value="12:30:00" class={plain} />
            <InputGroupAddon>
              <Clock2Icon class="text-muted-foreground" />
            </InputGroupAddon>
          </InputGroup>
        </Field>
      </FieldGroup>
    </CardFooter>
  </Card>
);
