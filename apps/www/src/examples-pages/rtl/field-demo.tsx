import { Translation } from "../../lib/language";
import { Button } from "@statosphere/ui/button";
import { Checkbox } from "@statosphere/ui/checkbox";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from "@statosphere/ui/field";
import { Input } from "@statosphere/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@statosphere/ui/select";
import { Textarea } from "@statosphere/ui/textarea";

const translations = {
  ar: {
    dir: "rtl" as const,
    locale: "ar-SA",
    paymentMethod: "طريقة الدفع",
    secureEncrypted: "جميع المعاملات آمنة ومشفرة",
    nameOnCard: "الاسم على البطاقة",
    namePlaceholder: "أحمد محمد",
    cardNumber: "رقم البطاقة",
    cardDescription: "أدخل رقمك المكون من 16 رقمًا.",
    cvv: "رمز الأمان",
    month: "الشهر",
    year: "السنة",
    billingAddress: "عنوان الفواتير",
    billingDescription: "عنوان الفواتير المرتبط بطريقة الدفع الخاصة بك",
    sameAsShipping: "نفس عنوان الشحن",
    comments: "تعليقات",
    commentsPlaceholder: "أضف أي تعليقات إضافية",
    submit: "إرسال",
    cancel: "إلغاء",
  },
  he: {
    dir: "rtl" as const,
    locale: "he-IL",
    paymentMethod: "אמצעי תשלום",
    secureEncrypted: "כל העסקאות מאובטחות ומוצפנות",
    nameOnCard: "שם על הכרטיס",
    namePlaceholder: "ישראל ישראלי",
    cardNumber: "מספר כרטיס",
    cardDescription: "הזן את המספר בן 16 הספרות שלך.",
    cvv: "קוד אבטחה",
    month: "חודש",
    year: "שנה",
    billingAddress: "כתובת לחיוב",
    billingDescription: "כתובת החיוב המשויכת לאמצעי התשלום שלך",
    sameAsShipping: "זהה לכתובת המשלוח",
    comments: "הערות",
    commentsPlaceholder: "הוסף הערות נוספות",
    submit: "שלח",
    cancel: "ביטול",
  },
}

function formatCardNumber(locale: string) {
  const formatter = new Intl.NumberFormat(locale, { useGrouping: false })
  return `${formatter.format(1234)} ${formatter.format(5678)} ${formatter.format(9012)} ${formatter.format(3456)}`
}

function formatCvv(locale: string) {
  return new Intl.NumberFormat(locale, { useGrouping: false }).format(123)
}

function getMonths(locale: string) {
  const formatter = new Intl.NumberFormat(locale, {
    minimumIntegerDigits: 2,
    useGrouping: false,
  })
  return Array.from({ length: 12 }, (_, i) => {
    const value = String(i + 1).padStart(2, "0")
    return { label: formatter.format(i + 1), value }
  })
}

function getYears(locale: string) {
  const formatter = new Intl.NumberFormat(locale, { useGrouping: false })
  return Array.from({ length: 6 }, (_, i) => {
    const year = 2024 + i
    return { label: formatter.format(year), value: String(year) }
  })
}

export function FieldDemo() {
  const { language } = $use(Translation);
  const lang = language === "he" ? "he" : "ar";
  const t = translations[lang];
  const months = getMonths(t.locale)
  const years = getYears(t.locale)
  const cardPlaceholder = formatCardNumber(t.locale)
  const cvvPlaceholder = formatCvv(t.locale)

  return (
    <div dir={t.dir} class="w-full max-w-md rounded-lg border p-6">
      <form>
        <FieldGroup>
          <FieldSet>
            <FieldLegend>{t.paymentMethod}</FieldLegend>
            <FieldDescription>{t.secureEncrypted}</FieldDescription>
            <FieldGroup>
              <Field>
                <FieldLabel for={`rtl-card-name-${lang}`}>{t.nameOnCard}</FieldLabel>
                <Input
                  id={`rtl-card-name-${lang}`}
                  placeholder={t.namePlaceholder}
                  required
                />
              </Field>
              <div class="grid grid-cols-3 gap-4">
                <Field class="col-span-2">
                  <FieldLabel for={`rtl-card-number-${lang}`}>
                    {t.cardNumber}
                  </FieldLabel>
                  <Input
                    id={`rtl-card-number-${lang}`}
                    placeholder={cardPlaceholder}
                    required
                  />
                  <FieldDescription>{t.cardDescription}</FieldDescription>
                </Field>
                <Field class="col-span-1">
                  <FieldLabel for={`rtl-cvv-${lang}`}>{t.cvv}</FieldLabel>
                  <Input id={`rtl-cvv-${lang}`} placeholder={cvvPlaceholder} required />
                </Field>
              </div>
              <div class="grid grid-cols-2 gap-4">
                <Field>
                  <FieldLabel for={`rtl-exp-month-${lang}`}>{t.month}</FieldLabel>
                  <Select>
                    <SelectTrigger id={`rtl-exp-month-${lang}`}>
                      <SelectValue placeholder="MM" />
                    </SelectTrigger>
                    <SelectContent data-lang={lang} dir={t.dir}>
                      <SelectGroup>
                        {months.map((item) => (
                          <SelectItem value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
                <Field>
                  <FieldLabel for={`rtl-exp-year-${lang}`}>{t.year}</FieldLabel>
                  <Select>
                    <SelectTrigger id={`rtl-exp-year-${lang}`}>
                      <SelectValue placeholder="YYYY" />
                    </SelectTrigger>
                    <SelectContent data-lang={lang} dir={t.dir}>
                      <SelectGroup>
                        {years.map((item) => (
                          <SelectItem value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
              </div>
            </FieldGroup>
          </FieldSet>
          <FieldSeparator />
          <FieldSet>
            <FieldLegend>{t.billingAddress}</FieldLegend>
            <FieldDescription>{t.billingDescription}</FieldDescription>
            <FieldGroup>
              <Field orientation="horizontal">
                <Checkbox id={`rtl-same-as-shipping-${lang}`} defaultChecked />
                <FieldLabel
                  for={`rtl-same-as-shipping-${lang}`}
                  class="font-normal"
                >
                  {t.sameAsShipping}
                </FieldLabel>
              </Field>
            </FieldGroup>
          </FieldSet>
          <FieldSeparator />
          <FieldSet>
            <FieldGroup>
              <Field>
                <FieldLabel for={`rtl-comments-${lang}`}>{t.comments}</FieldLabel>
                <Textarea
                  id={`rtl-comments-${lang}`}
                  placeholder={t.commentsPlaceholder}
                  class="resize-none"
                />
              </Field>
            </FieldGroup>
          </FieldSet>
          <Field orientation="horizontal">
            <Button type="submit">{t.submit}</Button>
            <Button variant="outline" type="button">
              {t.cancel}
            </Button>
          </Field>
        </FieldGroup>
      </form>
    </div>
  );
}
