import {
  IconApps,
  IconArrowUp,
  IconAt,
  IconBook,
  IconCircleDashedPlus,
  IconFileText,
  IconPaperclip,
  IconPlus,
  IconWorld,
  IconX,
} from "@statosphere/ui/icons/tabler";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@statosphere/ui/avatar";
import { Badge } from "@statosphere/ui/badge";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@statosphere/ui/command";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@statosphere/ui/dropdown-menu";
import { Field, FieldLabel } from "@statosphere/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@statosphere/ui/input-group";
import { Popover, PopoverContent, PopoverTrigger } from "@statosphere/ui/popover";
import { Switch } from "@statosphere/ui/switch";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@statosphere/ui/tooltip";

const avatars: Record<string, string> = {
  "أميرة حداد": "amira",
  "عمر بن علي": "omar",
  "صوفيا لندغرين": "sofia",
};
const people = Object.keys(avatars);

const MentionIcon = ({ title }: { title: string }) =>
  avatars[title] ? (
    <Avatar class="size-4">
      <AvatarImage src={`/avatars/${avatars[title]}.svg`} alt="" />
      <AvatarFallback>{title[0]}</AvatarFallback>
    </Avatar>
  ) : (
    <IconFileText class="size-4" />
  );

const Mentionable = ({ title, taken, onPick }: { title: string; taken: boolean; onPick: (title: string) => void }) => (
  <CommandItem
    value={title}
    disabled={taken}
    data-taken={taken || undefined}
    class="data-taken:hidden!"
    onSelect={(_, event) => {
      onPick(title);
      (event.target as Element).closest<HTMLElement>("[popover]")?.hidePopover();
    }}
  >
    <MentionIcon title={title} />
    {title}
  </CommandItem>
);

function Mentions() {
  const pages = [
    "ملاحظات الاجتماع",
    "لوحة المشروع",
    "أفكار وعصف ذهني",
    "التقويم والأحداث",
    "التوثيق",
    "الأهداف والغايات",
    "تخطيط الميزانية",
    "دليل الفريق",
    "المواصفات التقنية",
    "تقرير التحليلات",
  ];
  let mentions = $state<string[]>([]);
  return (
    <InputGroupAddon align="block-start">
      <Popover>
        <Tooltip>
          <TooltipTrigger render={<PopoverTrigger render={<InputGroupButton variant="outline" size="sm" class="rounded-full transition-transform" />} />}>
            <IconAt /> <span hidden={mentions.length > 0}>أضف سياق</span>
          </TooltipTrigger>
          <TooltipContent>اذكر شخصًا أو صفحة أو تاريخًا</TooltipContent>
        </Tooltip>
        <PopoverContent class="p-0" align="start" dir="rtl">
          <Command>
            <CommandInput placeholder="البحث في الصفحات..." />
            <CommandList>
              <CommandEmpty>لم يتم العثور على صفحات</CommandEmpty>
              <CommandGroup heading="الصفحات">
                {pages.map((title) => (
                  <Mentionable title={title} taken={mentions.includes(title)} onPick={(next) => (mentions = [...mentions, next])} />
                ))}
              </CommandGroup>
              <CommandGroup heading="المستخدمون">
                {people.map((title) => (
                  <Mentionable title={title} taken={mentions.includes(title)} onPick={(next) => (mentions = [...mentions, next])} />
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      <div class="-m-1.5 no-scrollbar flex gap-1 overflow-y-auto p-1.5">
        {[...pages, ...people].map((title) => (
          <InputGroupButton
            size="sm"
            variant="secondary"
            class="rounded-full pe-2! [&[hidden]]:hidden"
            hidden={!mentions.includes(title)}
            onClick={() => (mentions = mentions.filter((other) => other !== title))}
          >
            <MentionIcon title={title} />
            {title}
            <IconX />
          </InputGroupButton>
        ))}
      </div>
    </InputGroupAddon>
  );
}

function Models() {
  const models = [{ name: "تلقائي" }, { name: "وضع الوكيل", badge: "تجريبي" }, { name: "وضع التخطيط" }];
  let chosen = $state<string>("تلقائي");
  return (
    <div class="contents">
      <DropdownMenu>
        <Tooltip>
          <TooltipTrigger render={<DropdownMenuTrigger render={<InputGroupButton size="sm" class="rounded-full" />} />}>{chosen}</TooltipTrigger>
          <TooltipContent>اختر نموذج الذكاء الاصطناعي</TooltipContent>
        </Tooltip>
        <DropdownMenuContent side="top" align="start" class="w-48" dir="rtl">
          <DropdownMenuGroup class="w-48">
            <DropdownMenuLabel class="text-xs text-muted-foreground">اختر وضع الوكيل</DropdownMenuLabel>
            {models.map(({ name, badge }) => (
              <DropdownMenuCheckboxItem checked={name === chosen} onCheckedChange={(on) => on && (chosen = name)}>
                {name}
                {badge ? (
                  <Badge variant="secondary" class="h-5 rounded-sm bg-blue-100 px-1 text-xs text-blue-800 dark:bg-blue-900 dark:text-blue-100">
                    {badge}
                  </Badge>
                ) : null}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

function Scope() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <InputGroupButton size="sm" class="rounded-full" />
        }
      >
        <IconWorld /> جميع المصادر
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side="top"
        align="end"
        class="w-72"
        dir="rtl"
      >
        <DropdownMenuGroup>
          <DropdownMenuItem closeOnClick={false}>
            <label for="rtl-web-search" class="flex flex-1 items-center gap-2">
              <IconWorld /> البحث على الويب
              <Switch id="rtl-web-search" class="ms-auto" defaultChecked size="sm" />
            </label>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem closeOnClick={false}>
            <label for="rtl-apps" class="flex flex-1 items-center gap-2">
              <IconApps /> التطبيقات والتكاملات
              <Switch id="rtl-apps" class="ms-auto" defaultChecked size="sm" />
            </label>
          </DropdownMenuItem>
          <DropdownMenuItem>
            <IconCircleDashedPlus /> جميع المصادر التي يمكنني الوصول إليها
          </DropdownMenuItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <Avatar class="size-4">
                <AvatarImage src="/avatars/amira.svg" alt="" />
                <AvatarFallback>AH</AvatarFallback>
              </Avatar>
              أميرة حداد
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent
              class="w-72 rounded-lg p-0"
              dir="rtl"
              side="left"
            >
              <Command>
                <CommandInput
                  placeholder="ابحث أو استخدم المعرفة في..."
                           
                />
                <CommandList>
                  <CommandEmpty>لم يتم العثور على معرفة</CommandEmpty>
                  <CommandGroup>
                    {people.map((user) => (
                        <CommandItem
                          value={user}
                        >
                          <Avatar class="size-4">
                            <AvatarImage src={`/avatars/${avatars[user]}.svg`} alt="" />
                            <AvatarFallback>
                              {user[0]}
                            </AvatarFallback>
                          </Avatar>
                          {user}{" "}
                          <span class="text-muted-foreground">- مساحة العمل</span>
                        </CommandItem>
                      ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuItem>
            <IconBook /> مركز المساعدة
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem>
            <IconPlus /> ربط التطبيقات
          </DropdownMenuItem>
          <DropdownMenuLabel class="text-xs text-muted-foreground">
            سنبحث فقط في المصادر المحددة هنا.
          </DropdownMenuLabel>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function NotionPromptForm() {
  return (
    <div dir="rtl">
      <form>
        <Field>
          <FieldLabel for="rtl-notion-prompt" class="sr-only">
            الأمر
          </FieldLabel>
          <InputGroup>
            <InputGroupTextarea id="rtl-notion-prompt" placeholder="اسأل، ابحث، أو أنشئ أي شيء..." />
            <Mentions />
            <InputGroupAddon align="block-end" class="gap-1">
              <Tooltip>
                <TooltipTrigger render={<InputGroupButton size="icon-sm" class="rounded-full" aria-label="إرفاق ملف" />}>
                  <IconPaperclip />
                </TooltipTrigger>
                <TooltipContent>إرفاق ملف</TooltipContent>
              </Tooltip>
              <Models />
              <Scope />
              <InputGroupButton aria-label="إرسال" class="ms-auto rounded-full" variant="default" size="icon-sm">
                <IconArrowUp />
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </Field>
      </form>
    </div>
  );
}
