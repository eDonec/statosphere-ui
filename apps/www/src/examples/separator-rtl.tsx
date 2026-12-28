import { Translation } from "../lib/language";
import { Separator } from "@statosphere/ui/separator";

const translations = {
  en: {
    title: "shadcn/ui",
    subtitle: "The Foundation for your Design System",
    description: "A set of beautifully designed components that you can customize, extend, and build on.",
  },
  ar: {
    title: "shadcn/ui",
    subtitle: "الأساس لنظام التصميم الخاص بك",
    description: "مجموعة من المكونات المصممة بشكل جميل يمكنك تخصيصها وتوسيعها والبناء عليها.",
  },
  he: {
    title: "shadcn/ui",
    subtitle: "הבסיס למערכת העיצוב שלך",
    description: "סט של רכיבים מעוצבים בצורה יפה שאתה יכול להתאים אישית, להרחיב ולבנות עליהם.",
  },
};

export default function SeparatorRtl() {
  const { language, dir } = $use(Translation);
  const t = translations[language];

  return (
    <div class="flex max-w-sm flex-col gap-4 text-sm" dir={dir}>
      <div class="flex flex-col gap-1.5">
        <div class="leading-none font-medium">{t.title}</div>
        <div class="text-muted-foreground">{t.subtitle}</div>
      </div>
      <Separator />
      <div>{t.description}</div>
    </div>
  );
}
