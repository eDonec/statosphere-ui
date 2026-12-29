import { Button } from "@statosphere/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@statosphere/ui/tooltip";

export default function TooltipDisabled() {
  return (
    <>
      <Tooltip>
        <TooltipTrigger render={(props) => <span {...props} class={["inline-block w-fit", props.class]} />}>
          <Button variant="outline" disabled>
            Disabled
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>This feature is currently unavailable</p>
        </TooltipContent>
      </Tooltip>
    </>
  );
}
