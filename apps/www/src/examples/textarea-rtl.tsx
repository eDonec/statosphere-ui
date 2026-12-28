import { Translation } from "../lib/language";
import { Field, FieldDescription, FieldLabel } from "@statosphere/ui/field";
import { Textarea } from "@statosphere/ui/textarea";

const translations = {
  en: {
    label: "Feedback",
    placeholder: "Your feedback helps us improve...",
    description: "Share your thoughts about our service.",
  },
  ar: {
    label: "التعليقات",
    placeholder: "تعليقاتك تساعدنا على التحسين...",
    description: "شاركنا أفكارك حول خدمتنا.",
  },
  he: {
    label: "משוב",
    placeholder: "המשוב שלך עוזר לנו להשתפר...",
    description: "שתף את מחשבותיך על השירות שלנו.",
  },
};

export default function TextareaRtl() {
  const { language, dir } = $use(Translation);
  const t = translations[language];

  return (
    <Field class="w-full max-w-xs" dir={dir}>
      <FieldLabel for="feedback" dir={dir}>
        {t.label}
      </FieldLabel>
      <Textarea id="feedback" placeholder={t.placeholder} dir={dir} rows={4} />
      <FieldDescription dir={dir}>{t.description}</FieldDescription>
    </Field>
  );
}
