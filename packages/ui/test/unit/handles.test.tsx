import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { render } from "statosphere/test";
import { AlertDialog, AlertDialogContent, AlertDialogTitle, AlertDialogTrigger } from "@statosphere/ui/alert-dialog";
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from "@statosphere/ui/drawer";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@statosphere/ui/hover-card";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@statosphere/ui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@statosphere/ui/tooltip";

type Root = (props: Record<string, unknown>) => JSX.Element;
type Trigger = (props: Record<string, unknown>) => JSX.Element;

const parts: [string, unknown, unknown, () => JSX.Element, Record<string, unknown>[]][] = [
  ["Alert Dialog", AlertDialog, AlertDialogTrigger, () => <AlertDialogContent><AlertDialogTitle>Title</AlertDialogTitle></AlertDialogContent>, [{}]],
  ["Drawer", Drawer, DrawerTrigger, () => <DrawerContent><DrawerTitle>Title</DrawerTitle></DrawerContent>, [{}]],
  ["Popover", Popover, PopoverTrigger, () => <PopoverContent><PopoverTitle>Title</PopoverTitle></PopoverContent>, [{}, { openOnHover: true, delay: 100, closeDelay: 50 }]],
  ["Hover Card", HoverCard, HoverCardTrigger, () => <HoverCardContent>Content</HoverCardContent>, [{}, { delay: 0, closeDelay: 0 }]],
  ["Tooltip", Tooltip, TooltipTrigger, () => <TooltipContent>Content</TooltipContent>, [{}, { delay: 0, closeOnClick: false }, { disabled: true }]],
];
const roots: Record<string, unknown>[] = [{}, { defaultOpen: true }];

describe("a trigger that stands elsewhere is the same HTML as one inside its root", () => {
  for (const [name, root, trigger, content, triggers] of parts)
    for (const count of [1, 2])
      test(`${name}, ${count === 1 ? "one trigger" : "several triggers"}`, async () => {
        const Popup = root as Root;
        const Button = trigger as Trigger;
        const written = async (element: JSX.Element) => (await render(<div>{element}</div>)).html.replaceAll(/<span hidden[^>]*><\/span>/g, "");
        for (const settings of roots)
          for (const own of triggers) {
            const buttons = (handle?: string) => Array.from({ length: count }, (_, at) => <Button {...own} {...(handle ? { handle } : {})}>{`Open ${at}`}</Button>);
            const inside = await written(<Popup id="far" {...settings}>{buttons()}{content()}</Popup>);
            const apart = await written(<>{buttons("far")}<Popup handle="far" {...settings}>{content()}</Popup></>);
            assert.match(inside, /Open 0/);
            assert.equal(apart, inside);
          }
      });
});
