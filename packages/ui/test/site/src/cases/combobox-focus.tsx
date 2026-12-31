import { Button } from "@statosphere/ui/button";
import { Combobox, ComboboxContent, type ComboboxContentProps, ComboboxInput, ComboboxItem, ComboboxList, ComboboxTrigger, ComboboxValue } from "@statosphere/ui/combobox";

const fruits = ["Apple", "Banana", "Zucchini"];

function Picker(content: ComboboxContentProps) {
  return (
    <div>
      <Combobox items={fruits}>
        <ComboboxTrigger render={<Button variant="outline" />} aria-label="Fruit">
          <ComboboxValue placeholder="Pick" />
        </ComboboxTrigger>
        <ComboboxContent {...content}>
          <button type="button" id="inside">
            Inside
          </button>
          <ComboboxInput showTrigger={false} aria-label="Search" />
          <ComboboxList children={(fruit: string) => <ComboboxItem value={fruit}>{fruit}</ComboboxItem>} />
        </ComboboxContent>
      </Combobox>
      <button type="button" id="elsewhere">
        Elsewhere
      </button>
    </div>
  );
}

export const Focused = () => <Picker initialFocus="inside" finalFocus="elsewhere" />;
export const Unfocused = () => <Picker initialFocus={false} finalFocus={false} />;

export const FinalOfInput = () => (
  <div>
    <Combobox items={fruits}>
      <ComboboxInput aria-label="Fruit" />
      <ComboboxContent finalFocus="elsewhere">
        <ComboboxList children={(fruit: string) => <ComboboxItem value={fruit}>{fruit}</ComboboxItem>} />
      </ComboboxContent>
    </Combobox>
    <button type="button" id="elsewhere">
      Elsewhere
    </button>
  </div>
);

export const InitialOfInput = () => (
  <Combobox items={fruits}>
    <ComboboxInput aria-label="Fruit" />
    <ComboboxContent initialFocus="inside">
      <button type="button" id="inside">
        Inside
      </button>
      <ComboboxList children={(fruit: string) => <ComboboxItem value={fruit}>{fruit}</ComboboxItem>} />
    </ComboboxContent>
  </Combobox>
);
