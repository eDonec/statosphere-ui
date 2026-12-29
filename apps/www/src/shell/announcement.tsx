import { Badge } from "@statosphere/ui/badge";
import { ArrowRightIcon } from "@statosphere/ui/icons/lucide";

export const Announcement = () => (
  <Badge variant="secondary" class="h-[22px] gap-1 bg-muted px-2 py-0.5" render={<a href="/docs/changelog/" />}>
    An independent port of shadcn/ui <ArrowRightIcon />
  </Badge>
);
