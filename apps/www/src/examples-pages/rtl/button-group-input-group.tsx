import { AudioLinesIcon, PlusIcon } from "@statosphere/ui/icons/lucide";

import { Button } from "@statosphere/ui/button";
import { ButtonGroup } from "@statosphere/ui/button-group";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@statosphere/ui/input-group";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@statosphere/ui/tooltip";

export function ButtonGroupInputGroup() {
  let voice = $state(false);

  return (
    <ButtonGroup dir="rtl">
      <ButtonGroup>
        <Button variant="outline" size="icon" aria-label="إضافة">
          <PlusIcon />
        </Button>
      </ButtonGroup>
      <ButtonGroup class="flex-1">
        <InputGroup>
          <InputGroupInput
            placeholder={
              voice ? "سجل وأرسل صوتًا..." : "أرسل رسالة..."
            }
            disabled={voice}
          />
          <InputGroupAddon align="inline-end">
            <Tooltip>
              <TooltipTrigger
                render={
                  <InputGroupButton
                    onClick={() => (voice = !voice)}
                    data-active={voice}
                    class="data-[active=true]:bg-primary data-[active=true]:text-primary-foreground"
                    aria-pressed={voice}
                    size="icon-xs"
                    aria-label="الوضع الصوتي"
                  />
                }
              >
                <AudioLinesIcon />
              </TooltipTrigger>
              <TooltipContent>الوضع الصوتي</TooltipContent>
            </Tooltip>
          </InputGroupAddon>
        </InputGroup>
      </ButtonGroup>
    </ButtonGroup>
  );
}
