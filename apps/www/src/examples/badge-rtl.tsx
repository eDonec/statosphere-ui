import { BadgeCheck, BookmarkIcon } from "@statosphere/ui/icons/lucide";

import { Translation } from "../lib/language";
import { Badge } from "@statosphere/ui/badge";

const translations = {
  en: {
    badge: "Badge",
    secondary: "Secondary",
    destructive: "Destructive",
    outline: "Outline",
    verified: "Verified",
    bookmark: "Bookmark",
  },
  ar: {
    badge: "شارة",
    secondary: "ثانوي",
    destructive: "مدمر",
    outline: "مخطط",
    verified: "متحقق",
    bookmark: "إشارة مرجعية",
  },
  he: {
    badge: "תג",
    secondary: "משני",
    destructive: "הרסני",
    outline: "קווי מתאר",
    verified: "מאומת",
    bookmark: "סימנייה",
  },
};

export default function BadgeRtl() {
  const { language, dir } = $use(Translation);
  const t = translations[language];

  return (
    <div class="flex w-full flex-wrap justify-center gap-2" dir={dir}>
      <Badge>{t.badge}</Badge>
      <Badge variant="secondary">{t.secondary}</Badge>
      <Badge variant="destructive">{t.destructive}</Badge>
      <Badge variant="outline">{t.outline}</Badge>
      <Badge variant="secondary">
        <BadgeCheck data-icon="inline-start" />
        {t.verified}
      </Badge>
      <Badge variant="outline">
        {t.bookmark}
        <BookmarkIcon data-icon="inline-end" />
      </Badge>
    </div>
  );
}
