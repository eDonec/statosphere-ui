import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList } from "@statosphere/ui/combobox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@statosphere/ui/select";

const Fonts = () => (
  <>
    <SelectTrigger aria-label="Font"><SelectValue placeholder="Choose" /></SelectTrigger>
    <SelectContent>
      <SelectItem value="sans">Sans-serif</SelectItem>
      <SelectItem value="serif">Serif</SelectItem>
    </SelectContent>
  </>
);

const Fruits = () => (
  <>
    <ComboboxInput aria-label="Fruit" />
    <ComboboxContent>
      <ComboboxList>
        <ComboboxItem value="Apple">Apple</ComboboxItem>
        <ComboboxItem value="Banana">Banana</ComboboxItem>
      </ComboboxList>
    </ComboboxContent>
  </>
);

export const SelectOpen = () => <Select open><Fonts /></Select>;
export const SelectClosed = () => <Select open={false} defaultOpen><Fonts /></Select>;
export const SelectFree = () => <Select defaultOpen><Fonts /></Select>;
export const ComboboxOpen = () => <Combobox open><Fruits /></Combobox>;
export const ComboboxClosed = () => <Combobox open={false} defaultOpen><Fruits /></Combobox>;
export const ComboboxFree = () => <Combobox defaultOpen><Fruits /></Combobox>;
