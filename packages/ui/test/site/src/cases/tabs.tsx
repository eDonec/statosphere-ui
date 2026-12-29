import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@statosphere/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@statosphere/ui/popover";
import { Tabs, TabsContent, type TabsListProps, type TabsProps, TabsList, TabsTrigger } from "@statosphere/ui/tabs";
import { record } from "../record";

function Three({ root, list, disabled = [] }: { root?: Omit<TabsProps, "onValueChange">; list?: TabsListProps; disabled?: number[] }) {
  return (
    <div>
      <button type="button">Before</button>
      <Tabs {...root} onValueChange={(value) => record("change", value)}>
        <TabsList aria-label="Pages" {...list}>
          {[1, 2, 3].map((value) => (
            <TabsTrigger value={value} disabled={disabled.includes(value)}>{`Tab ${value}`}</TabsTrigger>
          ))}
        </TabsList>
        {[1, 2, 3].map((value) => (
          <TabsContent value={value}>{`Panel ${value}`}</TabsContent>
        ))}
      </Tabs>
      <button type="button">After</button>
    </div>
  );
}

export const Basic = () => <Three root={{ defaultValue: 1 }} />;
export const Implicit = () => <Three />;
export const None = () => <Three root={{ defaultValue: null }} />;
export const FirstDisabled = () => <Three disabled={[1]} />;
export const TwoDisabled = () => <Three disabled={[1, 2]} />;
export const AllDisabled = () => <Three disabled={[1, 2, 3]} />;
export const DisabledDefault = () => <Three root={{ defaultValue: 1 }} disabled={[1]} />;
export const MiddleDisabled = () => <Three root={{ defaultValue: 1 }} disabled={[2]} />;
export const Focus = () => <Three root={{ defaultValue: 1 }} list={{ activateOnFocus: true }} />;
export const FocusDisabled = () => <Three root={{ defaultValue: 1 }} list={{ activateOnFocus: true }} disabled={[2]} />;
export const VerticalDisabled = () => <Three root={{ defaultValue: 1, orientation: "vertical" }} disabled={[2]} />;
export const VerticalFocusDisabled = () => <Three root={{ defaultValue: 1, orientation: "vertical" }} list={{ activateOnFocus: true }} disabled={[2]} />;
export const EndsDisabled = () => <Three root={{ defaultValue: 2 }} disabled={[1, 3]} />;
export const FocusEndsDisabled = () => <Three root={{ defaultValue: 2 }} list={{ activateOnFocus: true }} disabled={[1, 3]} />;
export const RtlDisabled = () => (
  <div dir="rtl">
    <Three root={{ defaultValue: 1 }} disabled={[2]} />
  </div>
);
export const RtlFocusDisabled = () => (
  <div dir="rtl">
    <Three root={{ defaultValue: 1 }} list={{ activateOnFocus: true }} disabled={[2]} />
  </div>
);
export const NoLoop = () => <Three root={{ defaultValue: 1 }} list={{ loopFocus: false }} />;
export const Vertical = () => <Three root={{ defaultValue: 1, orientation: "vertical" }} />;
export const VerticalFocus = () => <Three root={{ defaultValue: 1, orientation: "vertical" }} list={{ activateOnFocus: true }} />;
export const Rtl = () => (
  <div dir="rtl">
    <Three root={{ defaultValue: 1 }} />
  </div>
);
export const RtlFocus = () => (
  <div dir="rtl">
    <Three root={{ defaultValue: 1 }} list={{ activateOnFocus: true }} />
  </div>
);
export const Refuses = () => (
  <div>
    <Tabs defaultValue="a" onValueChange={(_, event) => event.preventDefault()}>
      <TabsList>
        <TabsTrigger value="a">A</TabsTrigger>
        <TabsTrigger value="b">B</TabsTrigger>
      </TabsList>
      <TabsContent value="a">Panel a</TabsContent>
      <TabsContent value="b">Panel b</TabsContent>
    </Tabs>
  </div>
);
export const Parts = () => (
  <div>
    <h2 id="name">Named</h2>
    <Tabs defaultValue="a" lang="fr" class="my-root" style="color: rgb(1, 2, 3)" data-testid="root">
      <TabsList aria-labelledby="name" lang="fr" class="my-list" style="color: rgb(1, 2, 3)" data-testid="list">
        <TabsTrigger value="a" lang="fr" class="my-tab" style="color: rgb(1, 2, 3)" data-testid="tab">A</TabsTrigger>
      </TabsList>
      <TabsContent value="a" lang="fr" class="my-panel" style="color: rgb(1, 2, 3)" data-testid="panel">Panel</TabsContent>
    </Tabs>
  </div>
);
export const Empty = () => (
  <div>
    <Tabs data-testid="empty" />
    <Tabs data-testid="null">{null}</Tabs>
  </div>
);
export const InDialog = () => (
  <Dialog>
    <DialogTrigger>Open dialog</DialogTrigger>
    <DialogContent>
      <DialogTitle>Pages</DialogTitle>
      <Three />
    </DialogContent>
  </Dialog>
);
export const InPopover = () => (
  <Popover>
    <PopoverTrigger>Open popover</PopoverTrigger>
    <PopoverContent>
      <Three />
    </PopoverContent>
  </Popover>
);
