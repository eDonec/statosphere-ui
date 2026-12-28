import { BadgeCheckIcon, ChevronRightIcon } from "@statosphere/ui/icons/lucide";

import { Translation } from "../../lib/language";
import { Button } from "@statosphere/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@statosphere/ui/item";

const translations = {
  ar: {
    dir: "rtl" as const,
    twoFactor: "المصادقة الثنائية",
    twoFactorDescription: "التحقق عبر البريد الإلكتروني أو رقم الهاتف.",
    enable: "تفعيل",
    verified: "تم التحقق من ملفك الشخصي.",
  },
  he: {
    dir: "rtl" as const,
    twoFactor: "אימות דו-שלבי",
    twoFactorDescription: "אמת באמצעות אימייל או מספר טלפון.",
    enable: "הפעל",
    verified: "הפרופיל שלך אומת.",
  },
};

export function ItemDemo() {
  const { language } = $use(Translation);
  const lang = language === "he" ? "he" : "ar";
  const t = translations[lang];

  return (
    <div dir={t.dir} class="flex w-full max-w-md flex-col gap-6">
      <Item variant="outline">
        <ItemContent>
          <ItemTitle>{t.twoFactor}</ItemTitle>
          <ItemDescription class="text-pretty xl:hidden 2xl:block">
            {t.twoFactorDescription}
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button size="sm">{t.enable}</Button>
        </ItemActions>
      </Item>
      <Item variant="outline" size="sm">
        <ItemMedia>
          <BadgeCheckIcon class="size-5" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>{t.verified}</ItemTitle>
        </ItemContent>
        <ItemActions>
          <ChevronRightIcon class="size-4 rtl:rotate-180" />
        </ItemActions>
      </Item>
    </div>
  );
}
