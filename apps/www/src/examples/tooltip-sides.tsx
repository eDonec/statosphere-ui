import { Button } from "@statosphere/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@statosphere/ui/tooltip";

export default function TooltipSides() {
  return (
    <div class="flex flex-wrap gap-2">
      {(["left", "top", "bottom", "right"] as const).map((side) => (
        <Tooltip key={side}>
          <TooltipTrigger
            render={<Button variant="outline" class="w-fit capitalize" />}
          >
            {side}
          </TooltipTrigger>
          <TooltipContent side={side}>
            <p>Add to library</p>
          </TooltipContent>
        </Tooltip>
      ))}
    </div>
  );
}
