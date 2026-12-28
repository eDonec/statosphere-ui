import { Translation } from "../lib/language";
import { Field, FieldContent, FieldDescription, FieldLabel } from "@statosphere/ui/field";
import { Switch } from "@statosphere/ui/switch";

const texts = {
  en: {
    label: "Share across devices",
    description: "Focus is shared across devices, and turns off when you leave the app.",
  },
  ar: {
    label: "المشاركة عبر الأجهزة",
    description: "يتم مشاركة التركيز عبر الأجهزة، ويتم إيقاف تشغيله عند مغادرة التطبيق.",
  },
  he: {
    label: "שיתוף בין מכשירים",
    description: "המיקוד משותף בין מכשירים, וכבה כשאתה עוזב את האפליקציה.",
  },
};

export default function SwitchRtl() {
  const { language, dir } = $use(Translation);
  const t = texts[language];

  return (
    <Field orientation="horizontal" class="max-w-sm" dir={dir}>
      <FieldContent>
        <FieldLabel for={`switch-focus-mode-rtl-${language}`} dir={dir}>
          {t.label}
        </FieldLabel>
        <FieldDescription dir={dir}>{t.description}</FieldDescription>
      </FieldContent>
      <Switch id={`switch-focus-mode-rtl-${language}`} dir={dir} />
    </Field>
  );
}
