import { ArrowUpIcon } from "@statosphere/ui/icons/lucide";
import { Button } from "@statosphere/ui/button";

export default function ButtonRounded() {
  return (
    <div class="flex gap-2">
      <Button class="rounded-full">Get Started</Button>
      <Button variant="outline" size="icon" class="rounded-full">
        <ArrowUpIcon />
      </Button>
    </div>
  );
}
