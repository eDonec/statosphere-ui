import { IconMinus, IconPlus } from "@statosphere/ui/icons/tabler";

import { Translation } from "../../lib/language";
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

const translations = {
  ar: {
    dir: "rtl" as const,
    computeEnvironment: "بيئة الحوسبة",
    computeDescription: "اختر بيئة الحوسبة لمجموعتك.",
    kubernetes: "كوبرنيتس",
    kubernetesDescription:
      "تشغيل أحمال عمل GPU على مجموعة مُهيأة بـ K8s. هذا هو الافتراضي.",
    virtualMachine: "جهاز افتراضي",
    vmDescription: "الوصول إلى مجموعة VM مُهيأة لتشغيل أحمال العمل. (قريبًا)",
    numberOfGpus: "عدد وحدات GPU",
    gpuDescription: "يمكنك إضافة المزيد لاحقًا.",
    decrement: "إنقاص",
    increment: "زيادة",
    wallpaperTinting: "تلوين الخلفية",
    wallpaperDescription: "السماح بتلوين الخلفية.",
  },
  he: {
    dir: "rtl" as const,
    computeEnvironment: "סביבת מחשוב",
    computeDescription: "בחר את סביבת המחשוב לאשכול שלך.",
    kubernetes: "קוברנטיס",
    kubernetesDescription:
      "הפעל עומסי עבודה של GPU באשכול מוגדר K8s. זו ברירת המחדל.",
    virtualMachine: "מכונה וירטואלית",
    vmDescription: "גש לאשכול VM מוגדר להפעלת עומסי עבודה. (בקרוב)",
    numberOfGpus: "מספר GPUs",
    gpuDescription: "תוכל להוסיף עוד מאוחר יותר.",
    decrement: "הפחת",
    increment: "הגדל",
    wallpaperTinting: "צביעת טפט",
    wallpaperDescription: "אפשר לטפט להיצבע.",
  },
};

export function AppearanceSettings() {
  const { language } = $use(Translation);
  const lang = language === "he" ? "he" : "ar";
  const t = translations[lang];
  let gpus = $state(8);

  function type(event: Event & { currentTarget: HTMLInputElement }) {
    const value = Number.parseInt(event.currentTarget.value, 10);
    if (value >= 1 && value <= 99) gpus = value;
    else event.currentTarget.value = String(gpus);
  }

  return (
    <div dir={t.dir}>
      <FieldSet>
        <FieldGroup>
          <FieldSet>
            <FieldLegend>{t.computeEnvironment}</FieldLegend>
            <FieldDescription>{t.computeDescription}</FieldDescription>
            <RadioGroup defaultValue="kubernetes">
              <FieldLabel for={`rtl-kubernetes-${lang}`}>
                <Field orientation="horizontal">
                  <FieldContent>
                    <FieldTitle>{t.kubernetes}</FieldTitle>
                    <FieldDescription>
                      {t.kubernetesDescription}
                    </FieldDescription>
                  </FieldContent>
                  <RadioGroupItem
                    value="kubernetes"
                    id={`rtl-kubernetes-${lang}`}
                    aria-label={t.kubernetes}
                  />
                </Field>
              </FieldLabel>
              <FieldLabel for={`rtl-vm-${lang}`}>
                <Field orientation="horizontal">
                  <FieldContent>
                    <FieldTitle>{t.virtualMachine}</FieldTitle>
                    <FieldDescription>{t.vmDescription}</FieldDescription>
                  </FieldContent>
                  <RadioGroupItem
                    value="vm"
                    id={`rtl-vm-${lang}`}
                    aria-label={t.virtualMachine}
                  />
                </Field>
              </FieldLabel>
            </RadioGroup>
          </FieldSet>
          <FieldSeparator />
          <Field orientation="horizontal">
            <FieldContent>
              <FieldLabel for={`rtl-gpu-count-${lang}`}>{t.numberOfGpus}</FieldLabel>
              <FieldDescription>{t.gpuDescription}</FieldDescription>
            </FieldContent>
            <ButtonGroup>
              <Input
                id={`rtl-gpu-count-${lang}`}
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
                aria-label={t.decrement}
                onClick={() => (gpus -= 1)}
                disabled={gpus <= 1}
              >
                <IconMinus />
              </Button>
              <Button
                variant="outline"
                size="icon-sm"
                type="button"
                aria-label={t.increment}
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
              <FieldLabel for={`rtl-tinting-${lang}`}>
                {t.wallpaperTinting}
              </FieldLabel>
              <FieldDescription>{t.wallpaperDescription}</FieldDescription>
            </FieldContent>
            <Switch id={`rtl-tinting-${lang}`} defaultChecked />
          </Field>
        </FieldGroup>
      </FieldSet>
    </div>
  );
}
