import { Translation } from "../../lib/language";
import { Checkbox } from "@statosphere/ui/checkbox";
import { Field, FieldLabel } from "@statosphere/ui/field";

const translations = {
  ar: {
    dir: "rtl" as const,
    terms: "أوافق على الشروط والأحكام",
  },
  he: {
    dir: "rtl" as const,
    terms: "אני מסכים לתנאים וההגבלות",
  },
};

export function FieldCheckbox() {
  const { language } = $use(Translation);
  const lang = language === "he" ? "he" : "ar";
  const { dir, terms } = translations[lang];

  return (
    <div dir={dir}>
      <FieldLabel for={`checkbox-demo-rtl-${lang}`}>
        <Field orientation="horizontal">
          <Checkbox id={`checkbox-demo-rtl-${lang}`} defaultChecked />
          <FieldLabel for={`checkbox-demo-rtl-${lang}`} class="line-clamp-1">
            {terms}
          </FieldLabel>
        </Field>
      </FieldLabel>
    </div>
  );
}
