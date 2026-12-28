import { BookmarkIcon } from "@statosphere/ui/icons/lucide";

import { Translation } from "../lib/language";
import { Toggle } from "@statosphere/ui/toggle";

const texts = {
  en: {
    label: "Bookmark",
  },
  ar: {
    label: "إشارة مرجعية",
  },
  he: {
    label: "סימנייה",
  },
};

export default function ToggleRtl() {
  const { language, dir } = $use(Translation);
  const t = texts[language];

  return (
    <Toggle aria-label="Toggle bookmark" size="sm" variant="outline" dir={dir}>
      <BookmarkIcon class="group-aria-pressed/toggle:fill-foreground" />
      {t.label}
    </Toggle>
  );
}
