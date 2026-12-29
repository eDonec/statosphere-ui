import { Button } from "@statosphere/ui/button";
import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList, ComboboxTrigger } from "@statosphere/ui/combobox";
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from "@statosphere/ui/drawer";
import { Tooltip, TooltipContent, TooltipTrigger } from "@statosphere/ui/tooltip";
import { record } from "../record";

export const Handler = () => (
  <Drawer>
    <DrawerTrigger onClick={() => record("click")}>Open</DrawerTrigger>
    <DrawerContent><DrawerTitle>Title</DrawerTitle></DrawerContent>
  </Drawer>
);

export const HandlerOnRender = () => (
  <Drawer>
    <DrawerTrigger render={<Button variant="outline" />} onClick={() => record("click")}>Open</DrawerTrigger>
    <DrawerContent><DrawerTitle>Title</DrawerTitle></DrawerContent>
  </Drawer>
);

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
      <Combobox disabled={disabled} defaultValue="Apple"><ComboboxTrigger aria-label="Fruit" /><ComboboxContent><ComboboxInput showTrigger={false} aria-label="Search" /><ComboboxList><ComboboxItem value="Apple">Apple</ComboboxItem></ComboboxList></ComboboxContent></Combobox>
      <button type="button" onClick={() => (disabled = !disabled)}>Toggle</button>
    </div>
  );
};
