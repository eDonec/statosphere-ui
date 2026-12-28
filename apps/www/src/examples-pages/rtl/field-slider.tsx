import { Translation } from "../../lib/language";
import {
  Field,
  FieldDescription,
  FieldTitle,
} from "@statosphere/ui/field";
import { Slider } from "@statosphere/ui/slider";

const translations = {
  ar: {
    dir: "rtl" as const,
    locale: "ar-SA",
    title: "نطاق السعر",
    description: "حدد نطاق ميزانيتك",
    ariaLabel: "نطاق السعر",
    currency: "﷼",
  },
  he: {
    dir: "rtl" as const,
    locale: "he-IL",
    title: "טווח מחירים",
    description: "הגדר את טווח התקציב שלך",
    ariaLabel: "טווח מחירים",
    currency: "₪",
  },
};

function formatNumber(value: number, locale: string) {
  return new Intl.NumberFormat(locale).format(value);
};

export function FieldSlider() {
  const { language } = $use(Translation);
  const lang = language === "he" ? "he" : "ar";
  const t = translations[lang];
  let value = $state<readonly [number, number]>([200, 800]);

  return (
    <Field dir={t.dir}>
      <FieldTitle>{t.title}</FieldTitle>
      <FieldDescription>
        {t.description} ({t.currency}
        <span class="font-medium tabular-nums">
          {formatNumber(value[0], t.locale)}
        </span>{" "}
        -{" "}
        <span class="font-medium tabular-nums">
          {formatNumber(value[1], t.locale)}
        </span>
        ).
      </FieldDescription>
      <Slider
        value={value}
        onValueChange={(next) => (value = next as [number, number])}
        max={1000}
        min={0}
        step={10}
        class="mt-2 w-full"
        aria-label={t.ariaLabel}
      />
    </Field>
  );
}
