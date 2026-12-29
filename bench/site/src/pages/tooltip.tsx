import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@statosphere/ui/tooltip";

export default function Page() {
  return (
    <main>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger>Hover</TooltipTrigger>
          <TooltipContent>Add to library</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </main>
  );
}
