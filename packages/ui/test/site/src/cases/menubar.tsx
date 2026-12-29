import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  type MenubarProps,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from "@statosphere/ui/menubar";
import type { RenderProps } from "@statosphere/ui/slot";
import { record } from "../record";

function Recorded({ name }: { name: string }) {
  return <MenubarItem onClick={() => record("click", name)}>{name}</MenubarItem>;
}

function Bar({ wide, first, ...props }: MenubarProps & { wide?: boolean; first?: boolean }) {
  return (
    <div class="p-10">
      <button type="button">Before</button>
      <Menubar class="w-72" {...props}>
        <MenubarMenu>
          <MenubarTrigger disabled={first}>File</MenubarTrigger>
          <MenubarContent aria-label="File" class={wide ? "w-[calc(100vw-10px)]" : undefined}>
            <Recorded name="Open" />
            <Recorded name="Save" />
            <MenubarSub>
              <MenubarSubTrigger>Share</MenubarSubTrigger>
              <MenubarSubContent aria-label="Share">
                <Recorded name="Email" />
                <Recorded name="Print" />
              </MenubarSubContent>
            </MenubarSub>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>Edit</MenubarTrigger>
          <MenubarContent aria-label="Edit">
            <Recorded name="Copy" />
            <Recorded name="Paste" />
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>View</MenubarTrigger>
          <MenubarContent aria-label="View">
            <MenubarItem>Zoom In</MenubarItem>
            <MenubarCheckboxItem>Ruler</MenubarCheckboxItem>
            <MenubarSub>
              <MenubarSubTrigger>Layout</MenubarSubTrigger>
              <MenubarSubContent aria-label="Layout">
                <MenubarRadioGroup defaultValue="single">
                  <MenubarRadioItem value="single">Single column</MenubarRadioItem>
                  <MenubarRadioItem value="two">Two columns</MenubarRadioItem>
                </MenubarRadioGroup>
              </MenubarSubContent>
            </MenubarSub>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
      <button type="button">After</button>
    </div>
  );
}

export const Basic = () => <Bar />;
export const NoLoop = () => <Bar loopFocus={false} />;
export const Disabled = () => <Bar disabled />;
export const FirstDisabled = () => <Bar first />;
export const Vertical = () => <Bar orientation="vertical" class="w-40 flex-col" data-custom="yes" style={{ color: "green" }} />;
export const NonModal = () => (
  <div class="h-[300vh]">
    <Bar modal={false} />
  </div>
);
export const Tall = () => (
  <div class="h-[300vh]">
    <Bar />
  </div>
);
export const Wide = () => (
  <div class="h-[300vh]">
    <Bar wide />
  </div>
);
export const Rtl = () => (
  <div dir="rtl">
    <Bar />
  </div>
);

function Stand({ own, class: look, children, ...props }: RenderProps & { own?: boolean }) {
  return (
    <div data-wrapper="yes">
      <nav data-own="yes" {...props} class={["mt-3", look]} {...(own ? { style: { "text-indent": "3px" } } : {})}>
        {children}
      </nav>
    </div>
  );
}
const given = { class: "p-4", lang: "fr", "data-custom": "yes", style: { color: "green" } } as const;

export const Rendered = () => (
  <Bar
    {...given}
    render={(props) => (
      <div data-wrapper="yes">
        <nav data-own="yes" {...props} />
      </div>
    )}
  />
);
export const Slotted = () => <Bar {...given} render={<Stand />} />;
export const StyledByRender = () => <Bar render={(props) => <nav {...props} style={{ "text-indent": "3px" }} />} />;
export const StyledBySlot = () => <Bar render={<Stand own />} />;
