import { Translation } from "../../lib/language";
import { Card, CardContent } from "@statosphere/ui/card";
import { Checkbox } from "@statosphere/ui/checkbox";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from "@statosphere/ui/field";

const translations = {
  ar: {
    dir: "rtl" as const,
    legend: "كيف سمعت عنا؟",
    description: "اختر الخيار الذي يصف أفضل طريقة سمعت عنا من خلالها.",
    socialMedia: "التواصل الاجتماعي",
    searchEngine: "البحث",
    referral: "إحالة",
    other: "أخرى",
  },
  he: {
    dir: "rtl" as const,
    legend: "איך שמעת עלינו?",
    description: "בחר את האפשרות שמתארת בצורה הטובה ביותר כיצד שמעת עלינו.",
    socialMedia: "חברתיות",
    searchEngine: "חיפוש",
    referral: "הפניה",
    other: "אחר",
  },
};

export function FieldHear() {
  const { language } = $use(Translation);
  const lang = language === "he" ? "he" : "ar";
  const t = translations[lang];

  const options = [
    { label: t.socialMedia, value: "social-media" },
    { label: t.searchEngine, value: "search-engine" },
    { label: t.referral, value: "referral" },
    { label: t.other, value: "other" },
  ]

  return (
    <div dir={t.dir}>
      <Card class="border-0 py-4 shadow-none">
        <CardContent class="px-4">
          <form>
            <FieldGroup>
              <FieldSet class="gap-4">
                <FieldLegend>{t.legend}</FieldLegend>
                <FieldDescription class="line-clamp-1">
                  {t.description}
                </FieldDescription>
                <FieldGroup class="flex flex-row flex-wrap gap-2 [--radius:9999rem]">
                  {options.map((option) => (
                    <FieldLabel
                      for={`rtl-${option.value}-${lang}`}
                      class="w-fit!"
                    >
                      <Field
                        orientation="horizontal"
                        class="gap-1.5 overflow-hidden px-3! py-1.5! transition-all duration-100 ease-linear group-has-data-[state=checked]/field-label:px-2!"
                      >
                        <Checkbox
                          value={option.value}
                          id={`rtl-${option.value}-${lang}`}
                          defaultChecked={option.value === "social-media"}
                          class="-ms-6 translate-x-1 rounded-full transition-all duration-100 ease-linear data-checked:ms-0 data-checked:translate-x-0"
                        />
                        <FieldTitle>{option.label}</FieldTitle>
                      </Field>
                    </FieldLabel>
                  ))}
                </FieldGroup>
              </FieldSet>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
