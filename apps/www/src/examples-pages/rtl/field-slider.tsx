import {
  Field,
  FieldDescription,
  FieldTitle,
} from "@statosphere/ui/field";
import { Slider } from "@statosphere/ui/slider";

function formatNumber(value: number) {
  return new Intl.NumberFormat("ar-SA").format(value);
};

export function FieldSlider() {
  let value = $state<readonly [number, number]>([200, 800]);

  return (
    <Field dir="rtl">
      <FieldTitle>نطاق السعر</FieldTitle>
      <FieldDescription>
        حدد نطاق ميزانيتك (﷼
        <span class="font-medium tabular-nums">
          {formatNumber(value[0])}
        </span>{" "}
        -{" "}
        <span class="font-medium tabular-nums">
          {formatNumber(value[1])}
        </span>
        ).
      </FieldDescription>
      <Slider
        value={value}
        onValueChange={(next) => (value = next as [number, number])}
        max={1000}
        min={0}
        step={10}
        class="mt-2 w-full"
        aria-label="نطاق السعر"
      />
    </Field>
  );
}
