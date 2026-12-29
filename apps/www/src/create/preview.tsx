import { items } from "./items";
import { Switcher } from "./designer";

const names = JSON.stringify(Object.keys(items));
const begin = `{const frame=document.currentScript.previousElementSibling,query=new URLSearchParams(location.search),item=query.get("item"),address="/preview/"+(${names}.includes(item)?item:"preview-02")+"/";frame.dataset.shown=address;frame.src=address;frame.hidden=false;if(location.search)document.documentElement.dataset.waiting=""}`;

const look = "z-10 size-full flex-1";

export const Preview = () => (
  <div class="relative flex flex-1 flex-col justify-center overflow-hidden rounded-2xl ring ring-foreground/10 md:ring-muted dark:ring-foreground/10">
    <div class="relative z-0 mx-auto flex w-full flex-1 flex-col overflow-hidden">
      <div class="absolute inset-0 bg-muted dark:bg-muted/30" />
      <iframe class={look} title="Preview" hidden />
      <script>{begin}</script>
      <noscript class="relative flex-1">
        <iframe class="absolute inset-0 z-10 size-full" title="Preview" src="/preview/preview-02/" />
      </noscript>
    </div>
    <Switcher
      items={[
        { label: "01", name: "preview-02" },
        { label: "02", name: "preview" },
      ]}
    />
  </div>
);
