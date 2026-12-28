import { ChevronDownIcon } from "@statosphere/ui/icons/lucide";
import { Button } from "@statosphere/ui/button";
import { Card, CardContent } from "@statosphere/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@statosphere/ui/collapsible";

export default function CollapsibleBasic() {
  return (
    <Card class="mx-auto w-full max-w-sm">
      <CardContent>
        <Collapsible class="rounded-md data-open:bg-muted">
          <CollapsibleTrigger
            render={<Button variant="ghost" class="w-full" />}
          >
            Product details
            <ChevronDownIcon class="ml-auto group-data-panel-open/button:rotate-180" />
          </CollapsibleTrigger>
          <CollapsibleContent class="flex flex-col items-start gap-2 p-2.5 pt-0 text-sm">
            <div>
              This panel can be expanded or collapsed to reveal additional
              content.
            </div>
            <Button size="xs">Learn More</Button>
          </CollapsibleContent>
        </Collapsible>
      </CardContent>
    </Card>
  );
}
