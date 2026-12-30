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

const Pages = ({ value, defaultValue, orientation, disabled = [] }: Pick<TabsProps, "value" | "defaultValue" | "orientation"> & { disabled?: number[] }) => (
  <Tabs value={value} defaultValue={defaultValue} orientation={orientation} onValueChange={(next) => record("change", next)}>
    <TabsList>
      {[1, 2, 3].map((each) => (
        <TabsTrigger value={each} disabled={disabled.includes(each)}>{`Tab ${each}`}</TabsTrigger>
      ))}
    </TabsList>
    {[1, 2, 3].map((each) => (
      <TabsContent value={each}>{`Panel ${each}`}</TabsContent>
    ))}
  </Tabs>
);
export const Follows = () => {
  let value = $state<string | number | null>(1);
  return (
    <div>
      <button type="button" onClick={() => (value = 3)}>Third</button>
      <button type="button" onClick={() => (value = 1)}>First</button>
      <button type="button" onClick={() => (value = null)}>None</button>
      <button type="button" onClick={() => setTimeout(() => (value = 3), 300)}>Third soon</button>
      <Pages value={value} />
    </div>
  );
};
export const FollowsVertical = () => {
  let value = $state(1);
  return (
    <div>
      <button type="button" onClick={() => (value = 3)}>Third</button>
      <button type="button" onClick={() => (value = 1)}>First</button>
      <Pages value={value} orientation="vertical" />
    </div>
  );
};
export const FollowsDisabled = () => {
  let value = $state(2);
  return (
    <div>
      <button type="button" onClick={() => (value = 1)}>First</button>
      <Pages value={value} disabled={[1]} />
    </div>
  );
};
export const Holds = () => {
  let value = $state<string | number | null>("a");
  return (
    <div>
      <button type="button" onClick={() => (value = "b")}>Second</button>
      <Tabs value={value} onValueChange={(next, event) => { record("change", next); event.preventDefault(); }}>
        <TabsList>
          <TabsTrigger value="a">A</TabsTrigger>
          <TabsTrigger value="b">B</TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  );
};
export const Takes = () => {
  let value = $state<string | number | null>("a");
  return (
    <div>
      <output>{String(value)}</output>
      <Tabs value={value} onValueChange={(next) => { record("change", next); value = next; }}>
        <TabsList>
          <TabsTrigger value="a">A</TabsTrigger>
          <TabsTrigger value="b">B</TabsTrigger>
        </TabsList>
        <TabsContent value="a">Panel a</TabsContent>
        <TabsContent value="b">Panel b</TabsContent>
      </Tabs>
    </div>
  );
};
export const Grows = () => {
  let names = $state(["b", "c"]);
  let value = $state("b");
  return (
    <div>
      <button type="button" onClick={() => { names = ["b", "c", "a"]; value = "a"; }}>Add</button>
      <Tabs value={value}>
        <TabsList>{names.map((name) => <TabsTrigger key={name} value={name}>{name}</TabsTrigger>)}</TabsList>
      </Tabs>
    </div>
  );
};

const Switching = ({ value, defaultValue, off: start = false, second = false }: Pick<TabsProps, "value" | "defaultValue"> & { off?: boolean; second?: boolean }) => {
  let off = $state(start);
  return (
    <div>
      <button type="button" onClick={() => (off = !off)}>Switch</button>
      <Tabs value={value} defaultValue={defaultValue} onValueChange={(next) => record("change", next)}>
        <TabsList>
          <TabsTrigger value={0} disabled={off}>Tab 0</TabsTrigger>
          <TabsTrigger value={1} disabled={second}>Tab 1</TabsTrigger>
        </TabsList>
        <TabsContent value={0}>Panel 0</TabsContent>
        <TabsContent value={1}>Panel 1</TabsContent>
      </Tabs>
    </div>
  );
};
export const Falls = () => <Switching defaultValue={0} />;
export const FallsImplicit = () => <Switching />;
export const FallsAll = () => <Switching defaultValue={0} second />;
export const FallsAgain = () => <Switching defaultValue={0} off />;
export const FallsNever = () => <Switching value={0} />;
export const Late = () => <Switching off second />;

const Removing = ({ value, defaultValue, others = true }: Pick<TabsProps, "value" | "defaultValue"> & { others?: boolean }) => {
  let shown = $state(true);
  return (
    <div>
      <button type="button" onClick={() => (shown = false)}>Remove</button>
      <Tabs value={value} defaultValue={defaultValue} onValueChange={(next) => record("change", next)}>
        <TabsList>
          {shown && <TabsTrigger value={0}>Tab 0</TabsTrigger>}
          {others && <TabsTrigger value={1}>Tab 1</TabsTrigger>}
        </TabsList>
        <TabsContent value={0}>Panel 0</TabsContent>
      </Tabs>
    </div>
  );
};
export const Removed = () => <Removing defaultValue={0} />;
export const RemovedAll = () => <Removing defaultValue={0} others={false} />;
export const RemovedHeld = () => <Removing value={0} />;
export const Missing = () => <Three root={{ defaultValue: 9 }} />;

export const DefaultChanges = () => {
  let first = $state(1);
  return (
    <div>
      <button type="button" onClick={() => (first = 2)}>Change</button>
      <output>{first}</output>
      <Pages defaultValue={first} disabled={[1]} />
    </div>
  );
};

export const Comes = () => {
  let names = $state<string[]>([]);
  return (
    <div>
      <button type="button" onClick={() => (names = ["a", "b"])}>Add</button>
      <Tabs onValueChange={(next) => record("change", next)}>
        <TabsList>{names.map((name) => <TabsTrigger key={name} value={name}>{name}</TabsTrigger>)}</TabsList>
      </Tabs>
    </div>
  );
};

const Moving = ({ styles, panels = [] }: { styles: string; panels?: number[] }) => (
  <div>
    <style>{styles}</style>
    <Tabs defaultValue={1}>
      <TabsList>
        {[1, 2, 3].map((value) => (
          <TabsTrigger value={value}>{`Tab ${value}`}</TabsTrigger>
        ))}
      </TabsList>
      {[1, 2, 3].map((value) => (
        <TabsContent value={value} class={panels.includes(value) ? "animation-test-panel" : ""} data-testid={`panel-${value}`} onTransitionEnd={() => record("transition", value)}>
          {`Panel ${value}`}
        </TabsContent>
      ))}
    </Tabs>
  </div>
);
export const Entering = () => (
  <Moving panels={[2]} styles=".animation-test-panel { transition: opacity 1ms } .animation-test-panel[data-starting-style], .animation-test-panel[data-ending-style] { opacity: 0 }" />
);
export const Leaving = () => <Moving panels={[1]} styles="@keyframes test-anim { to { opacity: 0 } } .animation-test-panel[data-ending-style] { animation: test-anim 700ms }" />;
export const Fading = () => (
  <Moving panels={[1, 2, 3]} styles=".animation-test-panel { transition: opacity 400ms } .animation-test-panel[data-starting-style], .animation-test-panel[data-ending-style] { opacity: 0 }" />
);

export const Presses = () => (
  <form
    onSubmit={(event) => {
      event.preventDefault();
      record("submit");
    }}
    onReset={() => record("reset")}
  >
    <Tabs defaultValue="none">
      <TabsList>
        {(["button", "submit", "reset"] as const).map((type) => (
          <TabsTrigger value={type} type={type} onClick={() => record("click", type)}>
            {type}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  </form>
);
