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

export function FieldHear() {
  const options = [
    { label: "التواصل الاجتماعي", value: "social-media" },
    { label: "البحث", value: "search-engine" },
    { label: "إحالة", value: "referral" },
    { label: "أخرى", value: "other" },
  ]

  return (
    <div dir="rtl">
      <Card class="border-0 py-4 shadow-none">
        <CardContent class="px-4">
          <form>
            <FieldGroup>
              <FieldSet class="gap-4">
                <FieldLegend>كيف سمعت عنا؟</FieldLegend>
                <FieldDescription class="line-clamp-1">
                  اختر الخيار الذي يصف أفضل طريقة سمعت عنا من خلالها.
                </FieldDescription>
                <FieldGroup class="flex flex-row flex-wrap gap-2 [--radius:9999rem]">
                  {options.map((option) => (
                    <FieldLabel
                      for={`rtl-${option.value}`}
                      class="w-fit!"
                    >
                      <Field
                        orientation="horizontal"
                        class="gap-1.5 overflow-hidden px-3! py-1.5! transition-all duration-100 ease-linear group-has-data-[state=checked]/field-label:px-2!"
                      >
                        <Checkbox
                          value={option.value}
                          id={`rtl-${option.value}`}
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
