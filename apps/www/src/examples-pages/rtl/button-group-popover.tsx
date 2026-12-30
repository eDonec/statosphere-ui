import { BotIcon, ChevronDownIcon } from "@statosphere/ui/icons/lucide";

import { Button } from "@statosphere/ui/button";
import { ButtonGroup } from "@statosphere/ui/button-group";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@statosphere/ui/popover";
import { Separator } from "@statosphere/ui/separator";
import { Textarea } from "@statosphere/ui/textarea";

export function ButtonGroupPopover() {
  return (
    <ButtonGroup dir="rtl">
      <Button variant="outline" size="sm">
        <BotIcon /> المساعد
      </Button>
      <Popover>
        <PopoverTrigger
          render={
            <Button
              variant="outline"
              size="icon-sm"
              aria-label="فتح القائمة"
            />
          }
        >
          <ChevronDownIcon />
        </PopoverTrigger>
        <PopoverContent
          align="start"
          dir="rtl"
          data-lang="ar"
          class="p-0"
        >
          <div class="px-4 py-3">
            <div class="text-sm font-medium">مهام الوكيل</div>
          </div>
          <Separator />
          <div class="p-4 text-sm *:[p:not(:last-child)]:mb-2">
            <Textarea
              placeholder="صف مهمتك بلغة طبيعية."
              class="mb-4 resize-none"
            />
            <p class="font-medium">ابدأ مهمة جديدة مع المساعد</p>
            <p class="text-muted-foreground">صف مهمتك بلغة طبيعية. سيعمل المساعد في الخلفية ويفتح طلب سحب لمراجعتك.</p>
          </div>
        </PopoverContent>
      </Popover>
    </ButtonGroup>
  );
}
