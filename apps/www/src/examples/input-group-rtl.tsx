import { Search } from "@statosphere/ui/icons/lucide";

import { Translation } from "../lib/language";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@statosphere/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "@statosphere/ui/input-group";
import { Spinner } from "@statosphere/ui/spinner";

const translations = {
  en: {
    placeholder: "Search...",
    results: "12 results",
    searching: "Searching...",
    saving: "Saving...",
    savingChanges: "Saving changes...",
    textareaLabel: "Textarea",
    textareaPlaceholder: "Write a comment...",
    characterCount: "0/280",
    post: "Post",
    textareaDescription: "Footer positioned below the textarea.",
  },
  ar: {
    placeholder: "بحث...",
    results: "١٢ نتيجة",
    searching: "جاري البحث...",
    saving: "جاري الحفظ...",
    savingChanges: "جاري حفظ التغييرات...",
    textareaLabel: "منطقة النص",
    textareaPlaceholder: "اكتب تعليقًا...",
    characterCount: "٠/٢٨٠",
    post: "نشر",
    textareaDescription: "تذييل موضع أسفل منطقة النص.",
  },
  he: {
    placeholder: "חפש...",
    results: "12 תוצאות",
    searching: "מחפש...",
    saving: "שומר...",
    savingChanges: "שומר שינויים...",
    textareaLabel: "אזור טקסט",
    textareaPlaceholder: "כתוב תגובה...",
    characterCount: "0/280",
    post: "פרסם",
    textareaDescription: "כותרת תחתונה ממוקמת מתחת לאזור הטקסט.",
  },
};

export default function InputGroupRtl() {
  const { language, dir } = $use(Translation);
  const t = translations[language];

  return (
    <div class="grid w-full max-w-sm gap-6">
      <InputGroup class="max-w-xs">
        <InputGroupInput placeholder={t.placeholder} />
        <InputGroupAddon>
          <Search />
        </InputGroupAddon>
        <InputGroupAddon align="inline-end">{t.results}</InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupInput placeholder={t.searching} />
        <InputGroupAddon align="inline-end">
          <Spinner />
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupInput placeholder={t.savingChanges} />
        <InputGroupAddon align="inline-end">
          <InputGroupText>{t.saving}</InputGroupText>
          <Spinner />
        </InputGroupAddon>
      </InputGroup>
      <FieldGroup class="max-w-sm">
        <Field>
          <FieldLabel for="rtl-textarea">{t.textareaLabel}</FieldLabel>
          <InputGroup>
            <InputGroupTextarea id="rtl-textarea" placeholder={t.textareaPlaceholder} />
            <InputGroupAddon align="block-end">
              <InputGroupText>{t.characterCount}</InputGroupText>
              <InputGroupButton variant="default" size="sm" class="ms-auto">
                {t.post}
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
          <FieldDescription>{t.textareaDescription}</FieldDescription>
        </Field>
      </FieldGroup>
    </div>
  );
}
