import { Combobox, ComboboxContent, ComboboxItem, ComboboxList, ComboboxTrigger } from "@statosphere/ui/combobox";
import { Tooltip, TooltipContent, TooltipTrigger } from "@statosphere/ui/tooltip";

export const TooltipDisabled = () => {
  let disabled = $state(false);
  return (
    <div>
      <Tooltip defaultOpen disabled={disabled}>
        <TooltipTrigger>Open</TooltipTrigger>
        <TooltipContent data-testid="content">Content</TooltipContent>
      </Tooltip>
      <button type="button" onClick={() => (disabled = !disabled)}>Disable</button>
    </div>
  );
};

export const ComboboxDisabled = () => {
  let disabled = $state(true);
  return (
    <div>
      <Combobox disabled={disabled} defaultValue="Apple"><ComboboxTrigger aria-label="Fruit" /><ComboboxContent><ComboboxList><ComboboxItem value="Apple">Apple</ComboboxItem></ComboboxList></ComboboxContent></Combobox>
      <button type="button" onClick={() => (disabled = !disabled)}>Toggle</button>
    </div>
  );
};
