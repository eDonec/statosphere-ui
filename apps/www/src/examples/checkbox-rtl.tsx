import { Translation } from "../lib/language";
import { Checkbox } from "@statosphere/ui/checkbox";
import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel, FieldTitle } from "@statosphere/ui/field";
import { Label } from "@statosphere/ui/label";

const texts = {
  en: {
    acceptTerms: "Accept terms and conditions",
    acceptTermsDescription: "By clicking this checkbox, you agree to the terms.",
    enableNotifications: "Enable notifications",
    enableNotificationsDescription: "You can enable or disable notifications at any time.",
  },
  ar: {
    acceptTerms: "قبول الشروط والأحكام",
    acceptTermsDescription: "بالنقر على هذا المربع، فإنك توافق على الشروط.",
    enableNotifications: "تفعيل الإشعارات",
    enableNotificationsDescription: "يمكنك تفعيل أو إلغاء تفعيل الإشعارات في أي وقت.",
  },
  he: {
    acceptTerms: "קבל תנאים והגבלות",
    acceptTermsDescription: "על ידי לחיצה על תיבת הסימון הזו, אתה מסכים לתנאים.",
    enableNotifications: "הפעל התראות",
    enableNotificationsDescription: "אתה יכול להפעיל או להשבית התראות בכל עת.",
  },
};

export default function CheckboxRtl() {
  const { language, dir } = $use(Translation);
  const t = texts[language];

  return (
    <FieldGroup class="max-w-sm" dir={dir}>
      <Field orientation="horizontal">
        <Checkbox id={`terms-checkbox-rtl-${language}`} name="terms-checkbox" />
        <Label for={`terms-checkbox-rtl-${language}`}>{t.acceptTerms}</Label>
      </Field>
      <Field orientation="horizontal">
        <Checkbox id={`terms-checkbox-2-rtl-${language}`} name="terms-checkbox-2" defaultChecked />
        <FieldContent>
          <FieldLabel for={`terms-checkbox-2-rtl-${language}`}>{t.acceptTerms}</FieldLabel>
          <FieldDescription>{t.acceptTermsDescription}</FieldDescription>
        </FieldContent>
      </Field>
      <Field orientation="horizontal" data-disabled>
        <Checkbox id={`toggle-checkbox-rtl-${language}`} name="toggle-checkbox" disabled />
        <FieldLabel for={`toggle-checkbox-rtl-${language}`}>{t.enableNotifications}</FieldLabel>
      </Field>
      <FieldLabel>
        <Field orientation="horizontal">
          <Checkbox id={`toggle-checkbox-2-${language}`} name="toggle-checkbox-2" />
          <FieldContent>
            <FieldTitle>{t.enableNotifications}</FieldTitle>
            <FieldDescription>{t.enableNotificationsDescription}</FieldDescription>
          </FieldContent>
        </Field>
      </FieldLabel>
    </FieldGroup>
  );
}
