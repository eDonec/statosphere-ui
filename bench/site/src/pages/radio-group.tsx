import { RadioGroup, RadioGroupItem } from "@statosphere/ui/radio-group";

export default function Page() {
  return (
    <main>
      <RadioGroup name="plan" defaultValue="a">
        <RadioGroupItem value="a" />
        <RadioGroupItem value="b" />
      </RadioGroup>
    </main>
  );
}
