import { BotIcon, ChevronDownIcon } from "@statosphere/ui/icons/lucide";

import { Button } from "@statosphere/ui/button";
import { ButtonGroup } from "@statosphere/ui/button-group";
import { Field, FieldDescription, FieldLabel } from "@statosphere/ui/field";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@statosphere/ui/popover";
import { Textarea } from "@statosphere/ui/textarea";

export default function ButtonGroupPopover() {
  return (
    <ButtonGroup>
      <Button variant="outline">
        <BotIcon /> Copilot
      </Button>
      <Popover>
        <PopoverTrigger render={<Button variant="outline" size="icon" aria-label="Open Popover" />}>
          <ChevronDownIcon />
        </PopoverTrigger>
        <PopoverContent align="end" class="rounded-xl text-sm">
          <PopoverHeader>
            <PopoverTitle>Start a new task with Copilot</PopoverTitle>
            <PopoverDescription>Describe your task in natural language.</PopoverDescription>
          </PopoverHeader>
          <Field>
            <FieldLabel for="task" class="sr-only">
              Task Description
            </FieldLabel>
            <Textarea id="task" placeholder="I need to..." class="resize-none" />
            <FieldDescription>Copilot will open a pull request for review.</FieldDescription>
          </Field>
        </PopoverContent>
      </Popover>
    </ButtonGroup>
  );
}
