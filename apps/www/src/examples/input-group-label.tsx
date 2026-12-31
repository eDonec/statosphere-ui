import { InfoIcon } from "@statosphere/ui/icons/lucide";

import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@statosphere/ui/input-group";
import { Label } from "@statosphere/ui/label";
import { Tooltip, TooltipContent, TooltipTrigger } from "@statosphere/ui/tooltip";

export default function InputGroupLabel() {
  return (
    <div class="grid w-full max-w-sm gap-4">
      <InputGroup>
        <InputGroupInput id="email" placeholder="olivia" />
        <InputGroupAddon>
          <Label for="email">@</Label>
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupInput id="email-2" placeholder="olivia@example.com" />
        <InputGroupAddon align="block-start">
          <Label for="email-2" class="text-foreground">
            Email
          </Label>
          <Tooltip>
            <TooltipTrigger
              render={
                <InputGroupButton variant="ghost" aria-label="Help" class="ms-auto rounded-full" size="icon-xs" />
              }
            >
              <InfoIcon />
            </TooltipTrigger>
            <TooltipContent>
              <p>We&apos;ll use this to send you notifications</p>
            </TooltipContent>
          </Tooltip>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}
