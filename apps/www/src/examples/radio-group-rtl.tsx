import { Translation } from "../lib/language";
import { Field, FieldContent, FieldDescription, FieldLabel } from "@statosphere/ui/field";
import { RadioGroup, RadioGroupItem } from "@statosphere/ui/radio-group";

const texts = {
  en: {
    default: "Default",
    defaultDescription: "Standard spacing for most use cases.",
    comfortable: "Comfortable",
    comfortableDescription: "More space between elements.",
    compact: "Compact",
    compactDescription: "Minimal spacing for dense layouts.",
  },
  ar: {
    default: "افتراضي",
    defaultDescription: "تباعد قياسي لمعظم حالات الاستخدام.",
    comfortable: "مريح",
    comfortableDescription: "مساحة أكبر بين العناصر.",
    compact: "مضغوط",
    compactDescription: "تباعد أدنى للتخطيطات الكثيفة.",
  },
  he: {
    default: "ברירת מחדל",
    defaultDescription: "ריווח סטנדרטי לרוב מקרי השימוש.",
    comfortable: "נוח",
    comfortableDescription: "יותר מקום בין האלמנטים.",
    compact: "קומפקטי",
    compactDescription: "ריווח מינימלי לפריסות צפופות.",
  },
};

export default function RadioGroupRtl() {
  const { language, dir } = $use(Translation);
  const t = texts[language];

  return (
    <RadioGroup defaultValue="comfortable" class="w-fit" dir={dir}>
      <Field orientation="horizontal">
        <RadioGroupItem value="default" id={`r1-rtl-${language}`} dir={dir} />
        <FieldContent>
          <FieldLabel for={`r1-rtl-${language}`} dir={dir}>
            {t.default}
          </FieldLabel>
          <FieldDescription dir={dir}>{t.defaultDescription}</FieldDescription>
        </FieldContent>
      </Field>
      <Field orientation="horizontal">
        <RadioGroupItem value="comfortable" id={`r2-rtl-${language}`} dir={dir} />
        <FieldContent>
          <FieldLabel for={`r2-rtl-${language}`} dir={dir}>
            {t.comfortable}
          </FieldLabel>
          <FieldDescription dir={dir}>{t.comfortableDescription}</FieldDescription>
        </FieldContent>
      </Field>
      <Field orientation="horizontal">
        <RadioGroupItem value="compact" id={`r3-rtl-${language}`} dir={dir} />
        <FieldContent>
          <FieldLabel for={`r3-rtl-${language}`} dir={dir}>
            {t.compact}
          </FieldLabel>
          <FieldDescription dir={dir}>{t.compactDescription}</FieldDescription>
        </FieldContent>
      </Field>
    </RadioGroup>
  );
}
