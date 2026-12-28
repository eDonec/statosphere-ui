import { SaveIcon } from "@statosphere/ui/icons/lucide";
import { Button } from "@statosphere/ui/button";
import { Kbd } from "@statosphere/ui/kbd";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@statosphere/ui/tooltip";

export default function TooltipKeyboard() {
  return (
    <Tooltip>
      <TooltipTrigger render={<Button variant="outline" size="icon-sm" />}>
        <SaveIcon />
      </TooltipTrigger>
      <TooltipContent>
        Save Changes <Kbd>S</Kbd>
      </TooltipContent>
    </Tooltip>
  );
}
