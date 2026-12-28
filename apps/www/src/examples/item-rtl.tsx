import { BadgeCheckIcon, ChevronRightIcon } from "@statosphere/ui/icons/lucide";

import { Translation } from "../lib/language";
import { Button } from "@statosphere/ui/button";
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@statosphere/ui/item";

const translations = {
  en: {
    basicItem: "Basic Item",
    basicItemDesc: "A simple item with title and description.",
    action: "Action",
    verifiedTitle: "Your profile has been verified.",
  },
  ar: {
    basicItem: "عنصر أساسي",
    basicItemDesc: "عنصر بسيط يحتوي على عنوان ووصف.",
    action: "إجراء",
    verifiedTitle: "تم التحقق من ملفك الشخصي.",
  },
  he: {
    basicItem: "פריט בסיסי",
    basicItemDesc: "פריט פשוט עם כותרת ותיאור.",
    action: "פעולה",
    verifiedTitle: "הפרופיל שלך אומת.",
  },
};

export default function ItemRtl() {
  const { language, dir } = $use(Translation);
  const t = translations[language];

  return (
    <div class="flex w-full max-w-md flex-col gap-6" dir={dir}>
      <Item variant="outline" dir={dir}>
        <ItemContent>
          <ItemTitle>{t.basicItem}</ItemTitle>
          <ItemDescription>{t.basicItemDesc}</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button variant="outline" size="sm">
            {t.action}
          </Button>
        </ItemActions>
      </Item>
      <Item variant="outline" size="sm" render={(props) => <a href="#" {...props} />} dir={dir}>
        <ItemMedia>
          <BadgeCheckIcon class="size-5" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>{t.verifiedTitle}</ItemTitle>
        </ItemContent>
        <ItemActions>
          <ChevronRightIcon class="size-4" />
        </ItemActions>
      </Item>
    </div>
  );
}
