import { ArrowLeftIcon, ArrowRightIcon } from "@statosphere/ui/icons/lucide";

import { Translation } from "../../lib/language";
import { Button } from "@statosphere/ui/button";
import { ButtonGroup } from "@statosphere/ui/button-group";

const translations = {
  ar: {
    dir: "rtl" as const,
    locale: "ar-SA",
    previous: "السابق",
    next: "التالي",
  },
  he: {
    dir: "rtl" as const,
    locale: "he-IL",
    previous: "הקודם",
    next: "הבא",
  },
};

function formatNumber(value: number, locale: string) {
  return new Intl.NumberFormat(locale).format(value);
};

export function ButtonGroupNested() {
  const { language } = $use(Translation);
  const lang = language === "he" ? "he" : "ar";
  const t = translations[lang];

  return (
    <ButtonGroup dir={t.dir}>
      <ButtonGroup>
        <Button variant="outline" size="sm">
          {formatNumber(1, t.locale)}
        </Button>
        <Button variant="outline" size="sm">
          {formatNumber(2, t.locale)}
        </Button>
        <Button variant="outline" size="sm">
          {formatNumber(3, t.locale)}
        </Button>
      </ButtonGroup>
      <ButtonGroup>
        <Button variant="outline" size="icon-sm" aria-label={t.previous}>
          <ArrowLeftIcon class="rtl:rotate-180" />
        </Button>
        <Button variant="outline" size="icon-sm" aria-label={t.next}>
          <ArrowRightIcon class="rtl:rotate-180" />
        </Button>
      </ButtonGroup>
    </ButtonGroup>
  );
}
