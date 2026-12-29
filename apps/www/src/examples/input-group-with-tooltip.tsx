import { ChevronDownIcon, InfoIcon, StarIcon } from "@statosphere/ui/icons/lucide";
import { toast } from "@statosphere/ui/lib/sonner";

import { ButtonGroup, ButtonGroupText } from "@statosphere/ui/button-group";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@statosphere/ui/dropdown-menu";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@statosphere/ui/field";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@statosphere/ui/input-group";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@statosphere/ui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@statosphere/ui/tooltip";

export default function InputGroupWithTooltip() {
  let country = $state("+1");

  return (
    <FieldGroup>
      <Field>
        <FieldLabel for="input-tooltip-20">Tooltip</FieldLabel>
        <InputGroup>
          <InputGroupInput id="input-tooltip-20" />
          <InputGroupAddon align="inline-end">
            <Tooltip>
              <TooltipTrigger render={<InputGroupButton class="rounded-full" size="icon-xs" />}>
                <InfoIcon />
              </TooltipTrigger>
              <TooltipContent>This is content in a tooltip.</TooltipContent>
            </Tooltip>
          </InputGroupAddon>
        </InputGroup>
        <FieldDescription>This is a description of the input group.</FieldDescription>
      </Field>
      <Field>
        <FieldLabel for="input-dropdown-21">Dropdown</FieldLabel>
        <InputGroup>
          <InputGroupInput id="input-dropdown-21" />
          <InputGroupAddon>
            <DropdownMenu>
              <DropdownMenuTrigger render={<InputGroupButton class="text-muted-foreground tabular-nums" />}>
                {country} <ChevronDownIcon />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" class="min-w-16" sideOffset={10} alignOffset={-8}>
                <DropdownMenuItem onClick={() => (country = "+1")}>+1</DropdownMenuItem>
                <DropdownMenuItem onClick={() => (country = "+44")}>+44</DropdownMenuItem>
                <DropdownMenuItem onClick={() => (country = "+46")}>+46</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </InputGroupAddon>
        </InputGroup>
        <FieldDescription>This is a description of the input group.</FieldDescription>
      </Field>
      <Field>
        <FieldLabel for="input-secure-19">Popover</FieldLabel>
        <InputGroup>
          <Popover>
            <InputGroupAddon>
              <PopoverTrigger render={<InputGroupButton variant="secondary" size="icon-xs" />}>
                <InfoIcon />
              </PopoverTrigger>
            </InputGroupAddon>
            <PopoverContent align="start">
              <PopoverHeader>
                <PopoverTitle>Your connection is not secure.</PopoverTitle>
                <PopoverDescription>You should not enter any sensitive information on this site.</PopoverDescription>
              </PopoverHeader>
            </PopoverContent>
          </Popover>
          <InputGroupAddon class="ps-1 text-muted-foreground">https://</InputGroupAddon>
          <InputGroupInput id="input-secure-19" />
          <InputGroupAddon align="inline-end">
            <InputGroupButton size="icon-xs" onClick={() => toast("Added to favorites")}>
              <StarIcon />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        <FieldDescription>This is a description of the input group.</FieldDescription>
      </Field>
      <Field>
        <FieldLabel for="url">Button Group</FieldLabel>
        <ButtonGroup>
          <ButtonGroupText>https://</ButtonGroupText>
          <InputGroup>
            <InputGroupInput id="url" />
            <InputGroupAddon align="inline-end">
              <InfoIcon />
            </InputGroupAddon>
          </InputGroup>
          <ButtonGroupText>.com</ButtonGroupText>
        </ButtonGroup>
        <FieldDescription>This is a description of the input group.</FieldDescription>
      </Field>
    </FieldGroup>
  );
}
