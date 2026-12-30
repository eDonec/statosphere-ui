import { IconMinus, IconPlus } from "@statosphere/ui/icons/tabler";

import { Button } from "@statosphere/ui/button";
import { ButtonGroup } from "@statosphere/ui/button-group";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
} from "@statosphere/ui/field";
import { Input } from "@statosphere/ui/input";
import {
  RadioGroup,
  RadioGroupItem,
} from "@statosphere/ui/radio-group";
import { Switch } from "@statosphere/ui/switch";

export function AppearanceSettings() {
  let gpus = $state(8);

  function type(event: Event & { currentTarget: HTMLInputElement }) {
    const value = Number.parseInt(event.currentTarget.value, 10);
    if (value >= 1 && value <= 99) gpus = value;
    else event.currentTarget.value = String(gpus);
  }

  return (
    <div dir="rtl">
      <FieldSet>
        <FieldGroup>
          <FieldSet>
            <FieldLegend>بيئة الحوسبة</FieldLegend>
            <FieldDescription>اختر بيئة الحوسبة لمجموعتك.</FieldDescription>
            <RadioGroup defaultValue="kubernetes">
              <FieldLabel for="rtl-kubernetes">
                <Field orientation="horizontal">
                  <FieldContent>
                    <FieldTitle>كوبرنيتس</FieldTitle>
                    <FieldDescription>
                      تشغيل أحمال عمل GPU على مجموعة مُهيأة بـ K8s. هذا هو الافتراضي.
                    </FieldDescription>
                  </FieldContent>
                  <RadioGroupItem
                    value="kubernetes"
                    id="rtl-kubernetes"
                    aria-label="كوبرنيتس"
                  />
                </Field>
              </FieldLabel>
              <FieldLabel for="rtl-vm">
                <Field orientation="horizontal">
                  <FieldContent>
                    <FieldTitle>جهاز افتراضي</FieldTitle>
                    <FieldDescription>الوصول إلى مجموعة VM مُهيأة لتشغيل أحمال العمل. (قريبًا)</FieldDescription>
                  </FieldContent>
                  <RadioGroupItem
                    value="vm"
                    id="rtl-vm"
                    aria-label="جهاز افتراضي"
                  />
                </Field>
              </FieldLabel>
            </RadioGroup>
          </FieldSet>
          <FieldSeparator />
          <Field orientation="horizontal">
            <FieldContent>
              <FieldLabel for="rtl-gpu-count">عدد وحدات GPU</FieldLabel>
              <FieldDescription>يمكنك إضافة المزيد لاحقًا.</FieldDescription>
            </FieldContent>
            <ButtonGroup>
              <Input
                id="rtl-gpu-count"
                value={gpus}
                onInput={type}
                size={3}
                class="h-7 w-14! font-mono"
                maxlength={3}
              />
              <Button
                variant="outline"
                size="icon-sm"
                type="button"
                aria-label="إنقاص"
                onClick={() => (gpus -= 1)}
                disabled={gpus <= 1}
              >
                <IconMinus />
              </Button>
              <Button
                variant="outline"
                size="icon-sm"
                type="button"
                aria-label="زيادة"
                onClick={() => (gpus += 1)}
                disabled={gpus >= 99}
              >
                <IconPlus />
              </Button>
            </ButtonGroup>
          </Field>
          <FieldSeparator />
          <Field orientation="horizontal">
            <FieldContent>
              <FieldLabel for="rtl-tinting">
                تلوين الخلفية
              </FieldLabel>
              <FieldDescription>السماح بتلوين الخلفية.</FieldDescription>
            </FieldContent>
            <Switch id="rtl-tinting" defaultChecked />
          </Field>
        </FieldGroup>
      </FieldSet>
    </div>
  );
}
