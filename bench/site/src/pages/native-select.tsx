import { NativeSelect, NativeSelectOption, NativeSelectOptGroup } from "@statosphere/ui/native-select";

export default function Page() {
  return (
    <main>
      <NativeSelect size="sm">
        <NativeSelectOptGroup label="Fruit">
          <NativeSelectOption value="apple">Apple</NativeSelectOption>
        </NativeSelectOptGroup>
      </NativeSelect>
    </main>
  );
}
