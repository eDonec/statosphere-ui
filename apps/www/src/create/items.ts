import Preview from "../blocks/preview";
import Preview02 from "../blocks/preview-02";
import Preview03 from "../blocks/preview-03";
import AccordionExample from "../previews/accordion-example";
import AlertDialogExample from "../previews/alert-dialog-example";
import AlertExample from "../previews/alert-example";
import AspectRatioExample from "../previews/aspect-ratio-example";
import AvatarExample from "../previews/avatar-example";
import BadgeExample from "../previews/badge-example";
import BreadcrumbExample from "../previews/breadcrumb-example";
import ButtonExample from "../previews/button-example";
import ButtonGroupExample from "../previews/button-group-example";
import CalendarExample from "../previews/calendar-example";
import CardExample from "../previews/card-example";
import CarouselExample from "../previews/carousel-example";
import ChartExample from "../previews/chart-example";
import CheckboxExample from "../previews/checkbox-example";
import CodeBlockExample from "../previews/code-block-example";
import CollapsibleExample from "../previews/collapsible-example";
import ComboboxExample from "../previews/combobox-example";
import CommandExample from "../previews/command-example";
import ComponentExample from "../previews/component-example";
import ContextMenuExample from "../previews/context-menu-example";
import Demo from "../previews/demo";
import DialogExample from "../previews/dialog-example";
import DrawerExample from "../previews/drawer-example";
import DropdownMenuExample from "../previews/dropdown-menu-example";
import EmptyExample from "../previews/empty-example";
import FieldExample from "../previews/field-example";
import HoverCardExample from "../previews/hover-card-example";
import InputExample from "../previews/input-example";
import InputGroupExample from "../previews/input-group-example";
import InputOtpExample from "../previews/input-otp-example";
import ItemExample from "../previews/item-example";
import KbdExample from "../previews/kbd-example";
import LabelExample from "../previews/label-example";
import MenubarExample from "../previews/menubar-example";
import NavigationMenuExample from "../previews/navigation-menu-example";
import NativeSelectExample from "../previews/native-select-example";
import PaginationExample from "../previews/pagination-example";
import PopoverExample from "../previews/popover-example";
import ProgressExample from "../previews/progress-example";
import RadioGroupExample from "../previews/radio-group-example";
import ResizableExample from "../previews/resizable-example";
import ScrollAreaExample from "../previews/scroll-area-example";
import SelectExample from "../previews/select-example";
import SeparatorExample from "../previews/separator-example";
import SheetExample from "../previews/sheet-example";
import SidebarExample from "../previews/sidebar-example";
import SidebarFloatingExample from "../previews/sidebar-floating-example";
import SidebarIconExample from "../previews/sidebar-icon-example";
import SidebarInsetExample from "../previews/sidebar-inset-example";
import SkeletonExample from "../previews/skeleton-example";
import SliderExample from "../previews/slider-example";
import SonnerExample from "../previews/sonner-example";
import SpinnerExample from "../previews/spinner-example";
import SwitchExample from "../previews/switch-example";
import TableExample from "../previews/table-example";
import TabsExample from "../previews/tabs-example";
import TextareaExample from "../previews/textarea-example";
import ToastExample from "../previews/toast-example";
import ToggleExample from "../previews/toggle-example";
import ToggleGroupExample from "../previews/toggle-group-example";
import TooltipExample from "../previews/tooltip-example";

export interface Item {
  title: string;
  kind: "block" | "example";
  Shown: () => JSX.Element;
}

export const items: Readonly<Record<string, Item>> = {
  preview: { title: "Preview", kind: "block", Shown: Preview },
  "preview-02": { title: "Preview 02", kind: "block", Shown: Preview02 },
  "preview-03": { title: "Preview 03", kind: "block", Shown: Preview03 },
  "accordion-example": { title: "Accordion", kind: "example", Shown: AccordionExample },
  "alert-dialog-example": { title: "Alert Dialog", kind: "example", Shown: AlertDialogExample },
  "alert-example": { title: "Alert", kind: "example", Shown: AlertExample },
  "aspect-ratio-example": { title: "Aspect Ratio", kind: "example", Shown: AspectRatioExample },
  "avatar-example": { title: "Avatar", kind: "example", Shown: AvatarExample },
  "badge-example": { title: "Badge", kind: "example", Shown: BadgeExample },
  "breadcrumb-example": { title: "Breadcrumb", kind: "example", Shown: BreadcrumbExample },
  "button-example": { title: "Button", kind: "example", Shown: ButtonExample },
  "button-group-example": { title: "Button Group", kind: "example", Shown: ButtonGroupExample },
  "calendar-example": { title: "Calendar", kind: "example", Shown: CalendarExample },
  "card-example": { title: "Card", kind: "example", Shown: CardExample },
  "carousel-example": { title: "Carousel", kind: "example", Shown: CarouselExample },
  "chart-example": { title: "Chart", kind: "example", Shown: ChartExample },
  "checkbox-example": { title: "Checkbox", kind: "example", Shown: CheckboxExample },
  "code-block-example": { title: "Code Block", kind: "example", Shown: CodeBlockExample },
  "collapsible-example": { title: "Collapsible", kind: "example", Shown: CollapsibleExample },
  "combobox-example": { title: "Combobox", kind: "example", Shown: ComboboxExample },
  "command-example": { title: "Command", kind: "example", Shown: CommandExample },
  "component-example": { title: "Component", kind: "example", Shown: ComponentExample },
  "context-menu-example": { title: "Context Menu", kind: "example", Shown: ContextMenuExample },
  demo: { title: "Demo", kind: "example", Shown: Demo },
  "dialog-example": { title: "Dialog", kind: "example", Shown: DialogExample },
  "drawer-example": { title: "Drawer", kind: "example", Shown: DrawerExample },
  "dropdown-menu-example": { title: "Dropdown Menu", kind: "example", Shown: DropdownMenuExample },
  "empty-example": { title: "Empty", kind: "example", Shown: EmptyExample },
  "field-example": { title: "Field", kind: "example", Shown: FieldExample },
  "hover-card-example": { title: "Hover Card", kind: "example", Shown: HoverCardExample },
  "input-example": { title: "Input", kind: "example", Shown: InputExample },
  "input-group-example": { title: "Input Group", kind: "example", Shown: InputGroupExample },
  "input-otp-example": { title: "Input OTP", kind: "example", Shown: InputOtpExample },
  "item-example": { title: "Item", kind: "example", Shown: ItemExample },
  "kbd-example": { title: "Kbd", kind: "example", Shown: KbdExample },
  "label-example": { title: "Label", kind: "example", Shown: LabelExample },
  "menubar-example": { title: "Menubar", kind: "example", Shown: MenubarExample },
  "navigation-menu-example": { title: "Navigation Menu", kind: "example", Shown: NavigationMenuExample },
  "native-select-example": { title: "Native Select", kind: "example", Shown: NativeSelectExample },
  "pagination-example": { title: "Pagination", kind: "example", Shown: PaginationExample },
  "popover-example": { title: "Popover", kind: "example", Shown: PopoverExample },
  "progress-example": { title: "Progress", kind: "example", Shown: ProgressExample },
  "radio-group-example": { title: "Radio Group", kind: "example", Shown: RadioGroupExample },
  "resizable-example": { title: "Resizable", kind: "example", Shown: ResizableExample },
  "scroll-area-example": { title: "Scroll Area", kind: "example", Shown: ScrollAreaExample },
  "select-example": { title: "Select", kind: "example", Shown: SelectExample },
  "separator-example": { title: "Separator", kind: "example", Shown: SeparatorExample },
  "sheet-example": { title: "Sheet", kind: "example", Shown: SheetExample },
  "sidebar-example": { title: "Sidebar", kind: "example", Shown: SidebarExample },
  "sidebar-floating-example": { title: "Sidebar Floating", kind: "example", Shown: SidebarFloatingExample },
  "sidebar-icon-example": { title: "Sidebar Icon", kind: "example", Shown: SidebarIconExample },
  "sidebar-inset-example": { title: "Sidebar Inset", kind: "example", Shown: SidebarInsetExample },
  "skeleton-example": { title: "Skeleton", kind: "example", Shown: SkeletonExample },
  "slider-example": { title: "Slider", kind: "example", Shown: SliderExample },
  "sonner-example": { title: "Sonner", kind: "example", Shown: SonnerExample },
  "spinner-example": { title: "Spinner", kind: "example", Shown: SpinnerExample },
  "switch-example": { title: "Switch", kind: "example", Shown: SwitchExample },
  "table-example": { title: "Table", kind: "example", Shown: TableExample },
  "tabs-example": { title: "Tabs", kind: "example", Shown: TabsExample },
  "textarea-example": { title: "Textarea", kind: "example", Shown: TextareaExample },
  "toast-example": { title: "Toast", kind: "example", Shown: ToastExample },
  "toggle-example": { title: "Toggle", kind: "example", Shown: ToggleExample },
  "toggle-group-example": { title: "Toggle Group", kind: "example", Shown: ToggleGroupExample },
  "tooltip-example": { title: "Tooltip", kind: "example", Shown: TooltipExample },
};

export const isKnown = (name: string): boolean => Object.hasOwn(items, name);
