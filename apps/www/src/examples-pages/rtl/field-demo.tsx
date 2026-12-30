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

function formatCardNumber() {
  const formatter = new Intl.NumberFormat("ar-SA", { useGrouping: false })
  return `${formatter.format(1234)} ${formatter.format(5678)} ${formatter.format(9012)} ${formatter.format(3456)}`
}

function formatCvv() {
  return new Intl.NumberFormat("ar-SA", { useGrouping: false }).format(123)
}

function getMonths() {
  const formatter = new Intl.NumberFormat("ar-SA", {
    minimumIntegerDigits: 2,
    useGrouping: false,
  })
  return Array.from({ length: 12 }, (_, i) => {
    const value = String(i + 1).padStart(2, "0")
    return { label: formatter.format(i + 1), value }
  })
}

function getYears() {
  const formatter = new Intl.NumberFormat("ar-SA", { useGrouping: false })
  return Array.from({ length: 6 }, (_, i) => {
    const year = 2024 + i
    return { label: formatter.format(year), value: String(year) }
  })
}

export function FieldDemo() {
  const months = getMonths()
  const years = getYears()
  const cardPlaceholder = formatCardNumber()
  const cvvPlaceholder = formatCvv()

  return (
    <div dir="rtl" class="w-full max-w-md rounded-lg border p-6">
      <form>
        <FieldGroup>
          <FieldSet>
            <FieldLegend>طريقة الدفع</FieldLegend>
            <FieldDescription>جميع المعاملات آمنة ومشفرة</FieldDescription>
            <FieldGroup>
              <Field>
                <FieldLabel for="rtl-card-name">الاسم على البطاقة</FieldLabel>
                <Input
                  id="rtl-card-name"
                  placeholder="أحمد محمد"
                  required
                />
              </Field>
              <div class="grid grid-cols-3 gap-4">
                <Field class="col-span-2">
                  <FieldLabel for="rtl-card-number">
                    رقم البطاقة
                  </FieldLabel>
                  <Input
                    id="rtl-card-number"
                    placeholder={cardPlaceholder}
                    required
                  />
                  <FieldDescription>أدخل رقمك المكون من 16 رقمًا.</FieldDescription>
                </Field>
                <Field class="col-span-1">
                  <FieldLabel for="rtl-cvv">رمز الأمان</FieldLabel>
                  <Input id="rtl-cvv" placeholder={cvvPlaceholder} required />
                </Field>
              </div>
              <div class="grid grid-cols-2 gap-4">
                <Field>
                  <FieldLabel for="rtl-exp-month">الشهر</FieldLabel>
                  <Select>
                    <SelectTrigger id="rtl-exp-month">
                      <SelectValue placeholder="MM" />
                    </SelectTrigger>
                    <SelectContent data-lang="ar" dir="rtl">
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
                  <FieldLabel for="rtl-exp-year">السنة</FieldLabel>
                  <Select>
                    <SelectTrigger id="rtl-exp-year">
                      <SelectValue placeholder="YYYY" />
                    </SelectTrigger>
                    <SelectContent data-lang="ar" dir="rtl">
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
            <FieldLegend>عنوان الفواتير</FieldLegend>
            <FieldDescription>عنوان الفواتير المرتبط بطريقة الدفع الخاصة بك</FieldDescription>
            <FieldGroup>
              <Field orientation="horizontal">
                <Checkbox id="rtl-same-as-shipping" defaultChecked />
                <FieldLabel
                  for="rtl-same-as-shipping"
                  class="font-normal"
                >
                  نفس عنوان الشحن
                </FieldLabel>
              </Field>
            </FieldGroup>
          </FieldSet>
          <FieldSeparator />
          <FieldSet>
            <FieldGroup>
              <Field>
                <FieldLabel for="rtl-comments">تعليقات</FieldLabel>
                <Textarea
                  id="rtl-comments"
                  placeholder="أضف أي تعليقات إضافية"
                  class="resize-none"
                />
              </Field>
            </FieldGroup>
          </FieldSet>
          <Field orientation="horizontal">
            <Button type="submit">إرسال</Button>
            <Button variant="outline" type="button">
              إلغاء
            </Button>
          </Field>
        </FieldGroup>
      </form>
    </div>
  );
}
