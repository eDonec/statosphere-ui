import type { Children } from "statosphere";
import { Button } from "@statosphere/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@statosphere/ui/dropdown-menu";
import { Popover, PopoverContent, type PopoverContentProps, PopoverDescription, PopoverHeader, type PopoverProps, PopoverTitle, PopoverTrigger, type PopoverTriggerProps } from "@statosphere/ui/popover";

function Sample({ name = "Popover", root, trigger, content, children }: { name?: string; root?: PopoverProps; trigger?: PopoverTriggerProps; content?: PopoverContentProps; children?: Children }) {
  return (
    <Popover {...root}>
      <PopoverTrigger {...trigger}>{`Open ${name}`}</PopoverTrigger>
      <PopoverContent {...content}>
        <PopoverHeader>
          <PopoverTitle>{name}</PopoverTitle>
          <PopoverDescription>Description</PopoverDescription>
        </PopoverHeader>
        {children}
      </PopoverContent>
    </Popover>
  );
}

const Fields = () => (
  <>
    <input aria-label="Off" disabled />
    <input aria-label="First" />
    <input aria-label="Last" />
  </>
);

export const Basic = () => (
  <div>
    <button type="button">Before</button>
    <Sample>
      <Fields />
    </Sample>
    <button type="button">After</button>
  </div>
);

export const Empty = () => <Sample />;
export const Start = () => (
  <Sample>
    <input aria-label="First" />
    <input aria-label="Chosen" autofocus />
  </Sample>
);
export const Opened = () => (
  <Sample root={{ defaultOpen: true }}>
    <Fields />
  </Sample>
);
export const Modal = () => (
  <div style="height: 3000px">
    <Sample root={{ modal: true }}>
      <Fields />
    </Sample>
    <button type="button">After</button>
  </div>
);
export const ModalOpen = () => (
  <div style="height: 3000px">
    <Sample root={{ modal: true, defaultOpen: true }} />
  </div>
);
export const Off = () => (
  <div>
    <Sample trigger={{ disabled: true }} />
    <Sample name="hovered" trigger={{ disabled: true, openOnHover: true, delay: 0 }} />
  </div>
);

export const Hover = () => (
  <div>
    <button type="button">Before</button>
    <Sample trigger={{ openOnHover: true, delay: 100 }}>
      <Fields />
    </Sample>
    <Sample name="slow" trigger={{ openOnHover: true, delay: 0, closeDelay: 300 }} />
  </div>
);

export const Several = () => (
  <Popover>
    <PopoverTrigger>One</PopoverTrigger>
    <PopoverTrigger render={<Button variant="outline" />}>Two</PopoverTrigger>
    <PopoverContent>
      <PopoverTitle>Several</PopoverTitle>
    </PopoverContent>
  </Popover>
);

export function Later() {
  let more = $state(false);
  return (
    <div style="display: flex; gap: 300px">
      <button type="button" onClick={() => (more = true)}>More</button>
      <Popover>
        <PopoverTrigger>One</PopoverTrigger>
        {more && <PopoverTrigger>Two</PopoverTrigger>}
        <PopoverContent>
          <PopoverTitle>Later</PopoverTitle>
        </PopoverContent>
      </Popover>
    </div>
  );
}

export const Nested = () => (
  <Sample name="outer">
    <Sample name="inner">
      <input aria-label="Deep" />
    </Sample>
  </Sample>
);

export const Places = () => (
  <div style="display: grid; place-items: center; height: 600px">
    <div>
      {(["top", "right", "bottom", "left", "inline-start", "inline-end"] as const).map((side) => (
        <Sample name={side} content={{ side, sideOffset: 10, alignOffset: 5, align: "start" }} />
      ))}
    </div>
  </div>
);

export const OtherWay = () => (
  <div>
    {(["start", "end"] as const).map((align) => (
      <Sample name={align} content={{ align, dir: "rtl" }} />
    ))}
  </div>
);

export const Corner = () => (
  <div style="position: absolute; top: 0; left: 200px">
    <Sample content={{ side: "top" }} />
  </div>
);

const mark = (id: string) => ({ "data-testid": id, lang: "fr", class: "author", style: { color: "rgb(0, 128, 0)" } });

export const Forwarded = () => (
  <Popover id="own">
    <PopoverTrigger {...mark("trigger")}>Open</PopoverTrigger>
    <PopoverContent {...mark("content")}>
      <PopoverHeader {...mark("header")}>
        <PopoverTitle {...mark("title")}>Title</PopoverTitle>
        <PopoverDescription {...mark("description")}>Description</PopoverDescription>
      </PopoverHeader>
    </PopoverContent>
  </Popover>
);

export const WithMenu = () => (
  <div>
    <Sample>
      <DropdownMenu>
        <DropdownMenuTrigger>Menu</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>First item</DropdownMenuItem>
          <DropdownMenuItem>Second item</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <input aria-label="After the menu" />
    </Sample>
    <button type="button">After</button>
  </div>
);

export const Preceding = () => (
  <Popover>
    <PopoverContent>
      <PopoverTitle>Popover</PopoverTitle>
      <input aria-label="First" />
    </PopoverContent>
    <button type="button">Between</button>
    <PopoverTrigger>Open Popover</PopoverTrigger>
    <button type="button">After</button>
  </Popover>
);

export const Touch = () => (
  <div style="height: 3000px">
    <Sample name="narrow" root={{ modal: true }} content={{ style: { width: "240px" } }} />
    <Sample name="wide" root={{ modal: true }} content={{ style: { width: "calc(100vw - 10px)", "max-width": "none" } }} />
  </div>
);

export const ManyPopovers = () => (
  <div>
    {Array.from({ length: 20 }, (_, row) => (
      <Popover>
        <PopoverTrigger>Row {row + 1}</PopoverTrigger>
        <PopoverContent>
          <button type="button">Edit</button>
        </PopoverContent>
      </Popover>
    ))}
    <button type="button">Elsewhere</button>
  </div>
);
