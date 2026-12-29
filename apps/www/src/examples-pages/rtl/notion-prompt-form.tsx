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

import { Translation } from "../../lib/language";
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

const translations = {
  ar: {
    dir: "rtl" as const,
    prompt: "الأمر",
    placeholder: "اسأل، ابحث، أو أنشئ أي شيء...",
    addContext: "أضف سياق",
    mentionTooltip: "اذكر شخصًا أو صفحة أو تاريخًا",
    searchPages: "البحث في الصفحات...",
    noPagesFound: "لم يتم العثور على صفحات",
    pages: "الصفحات",
    users: "المستخدمون",
    attachFile: "إرفاق ملف",
    selectModel: "اختر نموذج الذكاء الاصطناعي",
    selectAgentMode: "اختر وضع الوكيل",
    webSearch: "البحث على الويب",
    appsIntegrations: "التطبيقات والتكاملات",
    allSourcesAccess: "جميع المصادر التي يمكنني الوصول إليها",
    findKnowledge: "ابحث أو استخدم المعرفة في...",
    noKnowledgeFound: "لم يتم العثور على معرفة",
    helpCenter: "مركز المساعدة",
    connectApps: "ربط التطبيقات",
    searchSourcesNote: "سنبحث فقط في المصادر المحددة هنا.",
    send: "إرسال",
    allSources: "جميع المصادر",
    auto: "تلقائي",
    agentMode: "وضع الوكيل",
    planMode: "وضع التخطيط",
    beta: "تجريبي",
    workspace: "مساحة العمل",
    meetingNotes: "ملاحظات الاجتماع",
    projectDashboard: "لوحة المشروع",
    ideasBrainstorming: "أفكار وعصف ذهني",
    calendarEvents: "التقويم والأحداث",
    documentation: "التوثيق",
    goalsObjectives: "الأهداف والغايات",
    budgetPlanning: "تخطيط الميزانية",
    teamDirectory: "دليل الفريق",
    technicalSpecs: "المواصفات التقنية",
    analyticsReport: "تقرير التحليلات",
  },
  he: {
    dir: "rtl" as const,
    prompt: "פקודה",
    placeholder: "שאל, חפש, או צור משהו...",
    addContext: "הוסף הקשר",
    mentionTooltip: "הזכר אדם, עמוד או תאריך",
    searchPages: "חפש עמודים...",
    noPagesFound: "לא נמצאו עמודים",
    pages: "עמודים",
    users: "משתמשים",
    attachFile: "צרף קובץ",
    selectModel: "בחר מודל AI",
    selectAgentMode: "בחר מצב סוכן",
    webSearch: "חיפוש באינטרנט",
    appsIntegrations: "אפליקציות ואינטגרציות",
    allSourcesAccess: "כל המקורות שיש לי גישה אליהם",
    findKnowledge: "מצא או השתמש בידע ב...",
    noKnowledgeFound: "לא נמצא ידע",
    helpCenter: "מרכז עזרה",
    connectApps: "חבר אפליקציות",
    searchSourcesNote: "נחפש רק במקורות שנבחרו כאן.",
    send: "שלח",
    allSources: "כל המקורות",
    auto: "אוטומטי",
    agentMode: "מצב סוכן",
    planMode: "מצב תכנון",
    beta: "בטא",
    workspace: "סביבת עבודה",
    meetingNotes: "הערות פגישה",
    projectDashboard: "לוח מחוונים לפרויקט",
    ideasBrainstorming: "רעיונות וסיעור מוחות",
    calendarEvents: "יומן ואירועים",
    documentation: "תיעוד",
    goalsObjectives: "מטרות ויעדים",
    budgetPlanning: "תכנון תקציב",
    teamDirectory: "ספריית צוות",
    technicalSpecs: "מפרט טכני",
    analyticsReport: "דוח אנליטיקה",
  },
};

const people = ["shadcn", "maxleiter", "evilrabbit"];

const MentionIcon = ({ title }: { title: string }) =>
  people.includes(title) ? (
    <Avatar class="size-4">
      <AvatarImage src={`https://github.com/${title}.png`} alt="" />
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
  const { language } = $use(Translation);
  const lang = language === "he" ? "he" : "ar";
  const t = translations[lang];
  const pages = [
    t.meetingNotes,
    t.projectDashboard,
    t.ideasBrainstorming,
    t.calendarEvents,
    t.documentation,
    t.goalsObjectives,
    t.budgetPlanning,
    t.teamDirectory,
    t.technicalSpecs,
    t.analyticsReport,
  ];
  let mentions = $state<string[]>([]);
  return (
    <InputGroupAddon align="block-start">
      <Popover>
        <Tooltip>
          <TooltipTrigger render={<PopoverTrigger render={<InputGroupButton variant="outline" size="sm" class="rounded-full transition-transform" />} />}>
            <IconAt /> <span hidden={mentions.length > 0}>{t.addContext}</span>
          </TooltipTrigger>
          <TooltipContent>{t.mentionTooltip}</TooltipContent>
        </Tooltip>
        <PopoverContent class="p-0" align="start" dir={t.dir}>
          <Command>
            <CommandInput placeholder={t.searchPages} />
            <CommandList>
              <CommandEmpty>{t.noPagesFound}</CommandEmpty>
              <CommandGroup heading={t.pages}>
                {pages.map((title) => (
                  <Mentionable title={title} taken={mentions.includes(title)} onPick={(next) => (mentions = [...mentions, next])} />
                ))}
              </CommandGroup>
              <CommandGroup heading={t.users}>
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
  const { language } = $use(Translation);
  const lang = language === "he" ? "he" : "ar";
  const t = translations[lang];
  const models = [{ name: t.auto }, { name: t.agentMode, badge: t.beta }, { name: t.planMode }];
  let chosen = $state<string>(t.auto);
  return (
    <div class="contents">
      <DropdownMenu>
        <Tooltip>
          <TooltipTrigger render={<DropdownMenuTrigger render={<InputGroupButton size="sm" class="rounded-full" />} />}>{chosen}</TooltipTrigger>
          <TooltipContent>{t.selectModel}</TooltipContent>
        </Tooltip>
        <DropdownMenuContent side="top" align="start" class="w-48" dir={t.dir}>
          <DropdownMenuGroup class="w-48">
            <DropdownMenuLabel class="text-xs text-muted-foreground">{t.selectAgentMode}</DropdownMenuLabel>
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
  const { language } = $use(Translation);
  const lang = language === "he" ? "he" : "ar";
  const t = translations[lang];
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <InputGroupButton size="sm" class="rounded-full" />
        }
      >
        <IconWorld /> {t.allSources}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side="top"
        align="end"
        class="w-72"
        dir={t.dir}
      >
        <DropdownMenuGroup>
          <DropdownMenuItem closeOnClick={false}>
            <label for={`rtl-web-search-${lang}`} class="flex flex-1 items-center gap-2">
              <IconWorld /> {t.webSearch}
              <Switch id={`rtl-web-search-${lang}`} class="ms-auto" defaultChecked size="sm" />
            </label>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem closeOnClick={false}>
            <label for={`rtl-apps-${lang}`} class="flex flex-1 items-center gap-2">
              <IconApps /> {t.appsIntegrations}
              <Switch id={`rtl-apps-${lang}`} class="ms-auto" defaultChecked size="sm" />
            </label>
          </DropdownMenuItem>
          <DropdownMenuItem>
            <IconCircleDashedPlus /> {t.allSourcesAccess}
          </DropdownMenuItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <Avatar class="size-4">
                <AvatarImage src="https://github.com/shadcn.png" alt="" />
                <AvatarFallback>CN</AvatarFallback>
              </Avatar>
              shadcn
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent
              class="w-72 rounded-lg p-0"
              dir={t.dir}
              side="left"
            >
              <Command>
                <CommandInput
                  placeholder={t.findKnowledge}
                           
                />
                <CommandList>
                  <CommandEmpty>{t.noKnowledgeFound}</CommandEmpty>
                  <CommandGroup>
                    {people.map((user) => (
                        <CommandItem
                          value={user}
                        >
                          <Avatar class="size-4">
                            <AvatarImage src={`https://github.com/${user}.png`} alt="" />
                            <AvatarFallback>
                              {user[0]}
                            </AvatarFallback>
                          </Avatar>
                          {user}{" "}
                          <span class="text-muted-foreground">- {t.workspace}</span>
                        </CommandItem>
                      ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuItem>
            <IconBook /> {t.helpCenter}
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem>
            <IconPlus /> {t.connectApps}
          </DropdownMenuItem>
          <DropdownMenuLabel class="text-xs text-muted-foreground">
            {t.searchSourcesNote}
          </DropdownMenuLabel>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function NotionPromptForm() {
  const { language } = $use(Translation);
  const lang = language === "he" ? "he" : "ar";
  const t = translations[lang];
  return (
    <div dir={t.dir}>
      <form>
        <Field>
          <FieldLabel for={`rtl-notion-prompt-${lang}`} class="sr-only">
            {t.prompt}
          </FieldLabel>
          <InputGroup>
            <InputGroupTextarea id={`rtl-notion-prompt-${lang}`} placeholder={t.placeholder} />
            <Mentions />
            <InputGroupAddon align="block-end" class="gap-1">
              <Tooltip>
                <TooltipTrigger render={<InputGroupButton size="icon-sm" class="rounded-full" aria-label={t.attachFile} />}>
                  <IconPaperclip />
                </TooltipTrigger>
                <TooltipContent>{t.attachFile}</TooltipContent>
              </Tooltip>
              <Models />
              <Scope />
              <InputGroupButton aria-label={t.send} class="ms-auto rounded-full" variant="default" size="icon-sm">
                <IconArrowUp />
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </Field>
      </form>
    </div>
  );
}
