import { AudioLinesIcon, PlusIcon } from "@statosphere/ui/icons/lucide";

import { Button } from "@statosphere/ui/button";
import { ButtonGroup } from "@statosphere/ui/button-group";
import { Input } from "@statosphere/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@statosphere/ui/input-group";
import { Tooltip, TooltipContent, TooltipTrigger } from "@statosphere/ui/tooltip";

export default function ButtonGroupNested() {
  return (
    <ButtonGroup>
      <ButtonGroup>
        <Button variant="outline" size="icon">
          <PlusIcon />
        </Button>
      </ButtonGroup>
      <ButtonGroup>
        <InputGroup>
          <InputGroupInput placeholder="Send a message..." />
          <Tooltip>
            <TooltipTrigger render={<InputGroupAddon align="inline-end" />}>
              <AudioLinesIcon />
            </TooltipTrigger>
            <TooltipContent>Voice Mode</TooltipContent>
          </Tooltip>
        </InputGroup>
      </ButtonGroup>
    </ButtonGroup>
  );
}
