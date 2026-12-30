import { IconInfoCircle, IconStar } from "@statosphere/ui/icons/tabler";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@statosphere/ui/input-group";
import { Label } from "@statosphere/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@statosphere/ui/popover";

export function InputGroupButtonExample() {
  let favorite = $state(false);

  return (
    <div dir="rtl" class="grid w-full max-w-sm gap-6">
      <Label for="input-secure-rtl" class="sr-only">
        السعر
      </Label>
      <InputGroup class="[--radius:9999px]">
        <InputGroupInput id="input-secure-rtl" class="pe-0.5!" />
        <InputGroupAddon>
          <Popover>
            <PopoverTrigger
              render={
                <InputGroupButton
                  variant="secondary"
                  size="icon-xs"
                  aria-label="معلومات"
                />
              }
            >
              <IconInfoCircle />
            </PopoverTrigger>
            <PopoverContent
              align="end"
              alignOffset={10}
              class="flex flex-col gap-1 rounded-xl text-sm"
              data-lang="ar"
              dir="rtl"
            >
              <p class="font-medium">أدخل السعر بالريال السعودي.</p>
              <p>سيتم تحويل السعر تلقائياً.</p>
            </PopoverContent>
          </Popover>
        </InputGroupAddon>
        <InputGroupAddon class="text-muted-foreground">
          ر.س
        </InputGroupAddon>
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            class="group/favorite"
            aria-pressed={favorite}
            onClick={() => (favorite = !favorite)}
            size="icon-xs"
            aria-label="مفضل"
          >
            <IconStar class="group-aria-pressed/favorite:fill-primary group-aria-pressed/favorite:stroke-primary" />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}
