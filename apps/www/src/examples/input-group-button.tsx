import { IconCheck, IconCopy, IconInfoCircle, IconStar } from "@statosphere/ui/icons/tabler";

import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@statosphere/ui/input-group";
import { Popover, PopoverContent, PopoverTrigger } from "@statosphere/ui/popover";

export default function InputGroupButtonExample() {
  let isCopied = $state(false);
  let isFavorite = $state(false);

  $effect(() => {
    if (!isCopied) return;
    const timer = setTimeout(() => (isCopied = false), 2000);
    return () => clearTimeout(timer);
  });

  return (
    <div class="grid w-full max-w-sm gap-6">
      <InputGroup>
        <InputGroupInput placeholder="https://ui.statosphere.dev" readonly />
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            aria-label="Copy"
            title="Copy"
            size="icon-xs"
            onClick={async () => {
              await navigator.clipboard.writeText("https://ui.statosphere.dev");
              isCopied = true;
            }}
          >
            {isCopied ? <IconCheck /> : <IconCopy />}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <InputGroup class="[--radius:9999px]">
        <Popover>
          <InputGroupAddon>
            <PopoverTrigger
              render={<InputGroupButton variant="secondary" size="icon-xs" aria-label="About this connection" />}
            >
              <IconInfoCircle />
            </PopoverTrigger>
          </InputGroupAddon>
          <PopoverContent align="start" class="flex flex-col gap-1 rounded-xl text-sm">
            <p class="font-medium">Your connection is not secure.</p>
            <p>You should not enter any sensitive information on this site.</p>
          </PopoverContent>
        </Popover>
        <InputGroupAddon class="ps-1.5 text-muted-foreground">https://</InputGroupAddon>
        <InputGroupInput id="input-secure-19" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            aria-label="Favorite"
            aria-pressed={isFavorite}
            data-favorite={`${isFavorite}`}
            onClick={() => (isFavorite = !isFavorite)}
            size="icon-xs"
            class="group/favorite"
          >
            <IconStar class="group-data-[favorite=true]/favorite:fill-blue-600 group-data-[favorite=true]/favorite:stroke-blue-600" />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupInput placeholder="Type to search..." />
        <InputGroupAddon align="inline-end">
          <InputGroupButton variant="secondary">Search</InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}
