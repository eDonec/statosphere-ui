import { Translation } from "../lib/language";
import { Field, FieldDescription, FieldLabel } from "@statosphere/ui/field";
import { Input } from "@statosphere/ui/input";

const translations = {
  en: {
    apiKey: "API Key",
    placeholder: "sk-...",
    description: "Your API key is encrypted and stored securely.",
  },
  ar: {
    apiKey: "مفتاح API",
    placeholder: "sk-...",
    description: "مفتاح API الخاص بك مشفر ومخزن بأمان.",
  },
  he: {
    apiKey: "מפתח API",
    placeholder: "sk-...",
    description: "מפתח ה-API שלך מוצפן ונשמר בצורה מאובטחת.",
  },
};

export default function InputRtl() {
  const { language, dir } = $use(Translation);
  const t = translations[language];

  return (
    <Field dir={dir}>
      <FieldLabel for="input-rtl-api-key">{t.apiKey}</FieldLabel>
      <Input id="input-rtl-api-key" type="password" placeholder={t.placeholder} dir={dir} />
      <FieldDescription>{t.description}</FieldDescription>
    </Field>
  );
}
