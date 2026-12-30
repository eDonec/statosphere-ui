import {
  IconCheck,
  IconChevronDown,
  IconInfoCircle,
  IconPlus,
} from "@statosphere/ui/icons/tabler";
import { ArrowUpIcon, Search } from "@statosphere/ui/icons/lucide";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@statosphere/ui/dropdown-menu";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "@statosphere/ui/input-group";
import { Separator } from "@statosphere/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@statosphere/ui/tooltip";

export function InputGroupDemo() {
  return (
    <div dir="rtl" class="grid w-full max-w-sm gap-6">
      <InputGroup>
        <InputGroupInput placeholder="بحث..." />
        <InputGroupAddon>
          <Search />
        </InputGroupAddon>
        <InputGroupAddon align="inline-end">12 نتيجة</InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupInput placeholder="example.com" />
        <InputGroupAddon align="inline-end">
          <Tooltip>
            <TooltipTrigger
              render={
                <InputGroupButton
                  class="rounded-full"
                  size="icon-xs"
                  aria-label="إضافة"
                />
              }
            >
              <IconInfoCircle />
            </TooltipTrigger>
            <TooltipContent>هذا محتوى في تلميح.</TooltipContent>
          </Tooltip>
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupTextarea placeholder="اسأل، ابحث أو تحدث..." />
        <InputGroupAddon align="block-end">
          <InputGroupButton
            variant="outline"
            class="rounded-full"
            size="icon-xs"
            aria-label="إضافة"
          >
            <IconPlus />
          </InputGroupButton>
          <DropdownMenu>
            <DropdownMenuTrigger render={<InputGroupButton variant="ghost" />}>
              <IconChevronDown />
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="start">
              <DropdownMenuItem>تلقائي</DropdownMenuItem>
              <DropdownMenuItem>وكيل</DropdownMenuItem>
              <DropdownMenuItem>يدوي</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <InputGroupText class="ms-auto">52% مستخدم</InputGroupText>
          <Separator orientation="vertical" class="h-4!" />
          <InputGroupButton
            variant="default"
            class="rounded-full"
            size="icon-xs"
          >
            <ArrowUpIcon />
            <span class="sr-only">إرسال</span>
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupInput placeholder="shadcn" />
        <InputGroupAddon align="inline-end">
          <div class="flex size-4 items-center justify-center rounded-full bg-primary text-foreground">
            <IconCheck class="size-3 text-white" />
          </div>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}
