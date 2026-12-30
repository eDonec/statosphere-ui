
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
} from "@statosphere/ui/combobox";
import { Field, FieldLabel } from "@statosphere/ui/field";
import { Translation } from "../lib/language";

const categories = [
  "technology",
  "design",
  "business",
  "marketing",
  "education",
  "health",
] as const;

const texts = {
  en: {
    label: "Categories",
    placeholder: "Add categories",
    empty: "No categories found.",
    technology: "Technology",
    design: "Design",
    business: "Business",
    marketing: "Marketing",
    education: "Education",
    health: "Health",
  },
  ar: {
    label: "الفئات",
    placeholder: "أضف فئات",
    empty: "لم يتم العثور على فئات.",
    technology: "التكنولوجيا",
    design: "التصميم",
    business: "الأعمال",
    marketing: "التسويق",
    education: "التعليم",
    health: "الصحة",
  },
  he: {
    label: "קטגוריות",
    placeholder: "הוסף קטגוריות",
    empty: "לא נמצאו קטגוריות.",
    technology: "טכנולוגיה",
    design: "עיצוב",
    business: "עסקים",
    marketing: "שיווק",
    education: "חינוך",
    health: "בריאות",
  },
};

export default function ComboboxRtl() {
  const { language, dir } = $use(Translation);
  const t = texts[language];

  const categoryLabels: Record<string, string> = {
    technology: t.technology,
    design: t.design,
    business: t.business,
    marketing: t.marketing,
    education: t.education,
    health: t.health,
  }

  return (
    <Field class="mx-auto w-full max-w-xs">
      <FieldLabel>{t.label}</FieldLabel>
      <Combobox
        multiple
        autoHighlight
        items={categories}
        defaultValue={[categories[0]]}
        itemToStringValue={(item: (typeof categories)[number]) =>
          categoryLabels[item] || item
        }
      >
        <ComboboxChips>
          <ComboboxValue children={(values) => (
              <>
                {values.map((value: string) => (
                  <ComboboxChip key={value}>
                    {categoryLabels[value] || value}
                  </ComboboxChip>
                ))}
                <ComboboxChipsInput placeholder={t.placeholder} />
              </>
            )} />
        </ComboboxChips>
        <ComboboxContent
         
          dir={dir}
          data-lang={dir === "rtl" ? language : undefined}
        >
          <ComboboxEmpty>{t.empty}</ComboboxEmpty>
          <ComboboxList children={(item) => (
              <ComboboxItem value={item}>
                {categoryLabels[item] || item}
              </ComboboxItem>
            )} />
        </ComboboxContent>
      </Combobox>
    </Field>
  );
}
