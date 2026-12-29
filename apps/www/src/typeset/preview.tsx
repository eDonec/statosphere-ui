import { Button, buttonVariants } from "@statosphere/ui/button";
import { LinkSquare02Icon } from "@statosphere/ui/icons/hugeicons";
import { Tooltip, TooltipContent, TooltipTrigger } from "@statosphere/ui/tooltip";
import { contents, DEFAULTS } from "./params";

const names = JSON.stringify(contents.map(({ value }) => value));
const first = `/preview/typeset/${DEFAULTS.item}/`;
const begin = `{const frame=document.currentScript.previousElementSibling,item=new URLSearchParams(location.search).get("item"),address="/preview/typeset/"+(${names}.includes(item)?item:"${DEFAULTS.item}")+"/";frame.dataset.shown=address;frame.src=address;frame.hidden=false;if(location.search)document.documentElement.dataset.waiting=""}`;

const bar = "dark flex items-center gap-1 rounded-xl bg-card/90 p-1 shadow-xl backdrop-blur-xl";
const pill = "h-7 border-0 cursor-pointer rounded-lg text-xs font-medium text-muted-foreground transition-colors hover:text-foreground";

export const Preview = () => (
  <div class="relative isolate flex size-full min-h-0 flex-1 overflow-hidden rounded-2xl bg-background ring-1 ring-foreground/10">
    <iframe title="Typeset preview" class="size-full" hidden />
    <script>{begin}</script>
    <noscript class="size-full">
      <iframe title="Typeset preview" class="size-full" src={first} />
    </noscript>
    <div class="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center justify-center gap-1.5">
      <div class={bar}>
        {contents.map(({ value, label }, index) => (
          <Tooltip>
            <TooltipTrigger
              data-item={value}
              aria-label={label}
              aria-pressed={value === DEFAULTS.item ? "true" : "false"}
              render={<Button variant="ghost" size="sm" class={`${pill} min-w-7 px-2 aria-pressed:bg-accent aria-pressed:text-accent-foreground`} />}
            >
              {`${index + 1}`.padStart(2, "0")}
            </TooltipTrigger>
            <TooltipContent side="top" sideOffset={10}>
              {label}
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
      <div class={bar}>
        <a data-tab href={first} target="_blank" rel="noreferrer" data-slot="button" class={buttonVariants({ variant: "ghost", size: "sm", class: `${pill} px-2.5` })}>
          <LinkSquare02Icon class="size-3.5 md:hidden" />
          <span class="max-md:sr-only">Open in New Tab</span>
        </a>
      </div>
    </div>
  </div>
);
