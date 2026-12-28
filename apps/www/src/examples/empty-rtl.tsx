import { IconFolderCode } from "@statosphere/ui/icons/tabler";
import { ArrowUpRightIcon } from "@statosphere/ui/icons/lucide";

import { Translation } from "../lib/language";
import { Button, buttonVariants } from "@statosphere/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@statosphere/ui/empty";

const translations = {
  en: {
    title: "No Projects Yet",
    description: "You haven't created any projects yet. Get started by creating your first project.",
    createProject: "Create Project",
    importProject: "Import Project",
    learnMore: "Learn More",
  },
  ar: {
    title: "لا توجد مشاريع بعد",
    description: "لم تقم بإنشاء أي مشاريع بعد. ابدأ بإنشاء مشروعك الأول.",
    createProject: "إنشاء مشروع",
    importProject: "استيراد مشروع",
    learnMore: "تعرف على المزيد",
  },
  he: {
    title: "אין פרויקטים עדיין",
    description: "עדיין לא יצרת פרויקטים. התחל על ידי יצירת הפרויקט הראשון שלך.",
    createProject: "צור פרויקט",
    importProject: "ייבא פרויקט",
    learnMore: "למד עוד",
  },
};

export default function EmptyRtl() {
  const { language, dir } = $use(Translation);
  const t = translations[language];

  return (
    <Empty dir={dir}>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <IconFolderCode />
        </EmptyMedia>
        <EmptyTitle>{t.title}</EmptyTitle>
        <EmptyDescription>{t.description}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent class="flex-row justify-center gap-2">
        <Button>{t.createProject}</Button>
        <Button variant="outline">{t.importProject}</Button>
      </EmptyContent>
      <a href="#" class={buttonVariants({ variant: "link", class: "text-muted-foreground", size: "sm" })}>
        {t.learnMore} <ArrowUpRightIcon class="rtl:rotate-270" data-icon="inline-end" />
      </a>
    </Empty>
  );
}
