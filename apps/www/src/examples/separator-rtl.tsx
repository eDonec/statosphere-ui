import { Translation } from "../lib/language";
import { Separator } from "@statosphere/ui/separator";

const translations = {
  en: {
    title: "StatoSphere UI",
    subtitle: "The Foundation for your Design System",
    description: "A set of beautifully designed components that you can customize, extend, and build on.",
  },
  ar: {
    title: "StatoSphere UI",
    subtitle: "الأساس لنظام التصميم الخاص بك",
    description: "مجموعة من المكونات المصممة بشكل جميل يمكنك تخصيصها وتوسيعها والبناء عليها.",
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
