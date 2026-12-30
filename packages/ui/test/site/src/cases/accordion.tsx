import { Accordion, AccordionContent, AccordionItem, type AccordionItemProps, type AccordionProps, AccordionTrigger, type AccordionTriggerProps } from "@statosphere/ui/accordion";
import { Button } from "@statosphere/ui/button";
import { record } from "../record";

const Two = ({ first = {}, second = {}, ...props }: AccordionProps & { first?: AccordionItemProps; second?: AccordionItemProps }) => (
  <Accordion data-testid="root" {...props}>
    <AccordionItem value="one" data-testid="item-1" {...first}>
      <AccordionTrigger>Trigger 1</AccordionTrigger>
      <AccordionContent>
        <p style="height:80px">Panel contents 1</p>
      </AccordionContent>
    </AccordionItem>
    <AccordionItem value="two" data-testid="item-2" {...second}>
      <AccordionTrigger>Trigger 2</AccordionTrigger>
      <AccordionContent>
        <p style="height:80px">Panel contents 2</p>
      </AccordionContent>
    </AccordionItem>
  </Accordion>
);

export const Single = () => <Two />;
export const Multiple = () => <Two multiple />;
export const Open = () => <Two defaultValue={["one"]} />;
export const Disabled = () => <Two disabled defaultValue={["one"]} />;
export const DisabledItem = () => <Two defaultValue={["one"]} first={{ disabled: true }} />;
export const DisabledClosed = () => <Two first={{ disabled: true }} />;

export const NoValues = () => (
  <Accordion>
    <AccordionItem>
      <AccordionTrigger>Trigger 1</AccordionTrigger>
      <AccordionContent>Panel contents 1</AccordionContent>
    </AccordionItem>
    <AccordionItem>
      <AccordionTrigger>Trigger 2</AccordionTrigger>
      <AccordionContent>Panel contents 2</AccordionContent>
    </AccordionItem>
  </Accordion>
);

export const Ids = () => (
  <Accordion defaultValue={[0]}>
    <AccordionItem value={0}>
      <AccordionTrigger id="custom-trigger-id">Trigger 1</AccordionTrigger>
      <AccordionContent id="custom-panel-id">Panel contents 1</AccordionContent>
    </AccordionItem>
  </Accordion>
);

export const Nested = () => (
  <Accordion defaultValue={["outer"]}>
    <AccordionItem value="outer">
      <AccordionTrigger>Outer</AccordionTrigger>
      <AccordionContent>
        <Two />
      </AccordionContent>
    </AccordionItem>
  </Accordion>
);

export const Forwarded = () => (
  <Accordion data-testid="root" lang="fr" class="author" style="color:rgb(0, 128, 0)">
    <AccordionItem data-testid="item" lang="fr" class="author" style="color:rgb(0, 128, 0)">
      <AccordionTrigger data-testid="trigger" lang="fr" class="author" style="color:rgb(0, 128, 0)">
        Trigger
      </AccordionTrigger>
      <AccordionContent data-testid="panel" lang="fr" class="author" style="color:rgb(0, 128, 0)">
        Panel
      </AccordionContent>
    </AccordionItem>
  </Accordion>
);

export function Changes() {
  return (
    <div>
      <Accordion multiple onValueChange={(value, event) => record("value", { value, type: event.type })}>
        <AccordionItem value="one" onOpenChange={(open, event) => record("open", { open, type: event.type })}>
          <AccordionTrigger>Trigger 1</AccordionTrigger>
          <AccordionContent>1</AccordionContent>
        </AccordionItem>
        <AccordionItem value="two">
          <AccordionTrigger>Trigger 2</AccordionTrigger>
          <AccordionContent>2</AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

export function ChangesNumbers() {
  return (
    <div>
      <Accordion multiple onValueChange={(value) => record("value", value)}>
        <AccordionItem value={0}>
          <AccordionTrigger>Trigger 1</AccordionTrigger>
          <AccordionContent>1</AccordionContent>
        </AccordionItem>
        <AccordionItem value={1}>
          <AccordionTrigger>Trigger 2</AccordionTrigger>
          <AccordionContent>2</AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

export function ChangesSingle() {
  return (
    <div>
      <Accordion onValueChange={(value) => record("value", value)}>
        <AccordionItem value="one">
          <AccordionTrigger>Trigger 1</AccordionTrigger>
          <AccordionContent>1</AccordionContent>
        </AccordionItem>
        <AccordionItem value="two">
          <AccordionTrigger>Trigger 2</AccordionTrigger>
          <AccordionContent>2</AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

export function ItemRefuses() {
  return (
    <div>
      <Accordion onValueChange={(value) => record("value", value)}>
        <AccordionItem
          value="one"
          onOpenChange={(open, event) => {
            if (open) event.preventDefault();
          }}
        >
          <AccordionTrigger>Trigger 1</AccordionTrigger>
          <AccordionContent>Panel contents 1</AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

const refuse = (value: unknown, event: Event) => {
  record("value", value);
  event.preventDefault();
};

export function RootRefuses() {
  return (
    <div>
      <Accordion onValueChange={refuse}>
        <AccordionItem value="one">
          <AccordionTrigger>Trigger 1</AccordionTrigger>
          <AccordionContent>Panel contents 1</AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

export function RootRefusesMultiple() {
  return (
    <div>
      <Accordion multiple defaultValue={["two"]} onValueChange={refuse}>
        <AccordionItem value="one">
          <AccordionTrigger>Trigger 1</AccordionTrigger>
          <AccordionContent>Panel contents 1</AccordionContent>
        </AccordionItem>
        <AccordionItem value="two">
          <AccordionTrigger>Trigger 2</AccordionTrigger>
          <AccordionContent>Panel contents 2</AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

export function DisabledChanges() {
  return (
    <div>
      <Accordion onValueChange={(value) => record("value", value)}>
        <AccordionItem value="one" disabled onOpenChange={(open) => record("open", open)}>
          <AccordionTrigger disabled={false}>Trigger 1</AccordionTrigger>
          <AccordionContent>Panel contents 1</AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

export function DisabledRootChanges() {
  return (
    <div>
      <Accordion disabled onValueChange={(value) => record("value", value)}>
        <AccordionItem value="one" onOpenChange={(open) => record("open", open)}>
          <AccordionTrigger disabled={false}>Trigger 1</AccordionTrigger>
          <AccordionContent>Panel contents 1</AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

export const Follows = () => {
  let value = $state<(string | number)[]>([]);
  return (
    <div>
      <button type="button" onClick={() => (value = ["one"])}>One</button>
      <button type="button" onClick={() => (value = ["two"])}>Two</button>
      <button type="button" onClick={() => (value = [])}>None</button>
      <Accordion value={value} onValueChange={(next) => record("value", next)}>
        <AccordionItem value="one" onOpenChange={(open) => record("open", open)}>
          <AccordionTrigger>Trigger 1</AccordionTrigger>
          <AccordionContent>Panel contents 1</AccordionContent>
        </AccordionItem>
        <AccordionItem value="two">
          <AccordionTrigger>Trigger 2</AccordionTrigger>
          <AccordionContent>Panel contents 2</AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
};
export const FollowsMultiple = () => {
  let value = $state<(string | number)[]>(["two"]);
  return (
    <div>
      <button type="button" onClick={() => (value = ["one", "two"])}>Both</button>
      <button type="button" onClick={() => (value = [])}>None</button>
      <Two multiple value={value} />
    </div>
  );
};
export const Takes = () => {
  let value = $state<(string | number)[]>(["one"]);
  return (
    <div>
      <output>{value.join()}</output>
      <Two
        value={value}
        onValueChange={(next) => {
          record("value", next);
          value = next;
        }}
      />
    </div>
  );
};
export const HeldItem = () => (
  <Accordion value={[]} onValueChange={(next) => record("value", next)}>
    <AccordionItem value="one" onOpenChange={(_, event) => event.preventDefault()}>
      <AccordionTrigger>Trigger 1</AccordionTrigger>
      <AccordionContent>Panel contents 1</AccordionContent>
    </AccordionItem>
  </Accordion>
);
export const HeldRoot = () => {
  let value = $state<(string | number)[]>([]);
  return (
    <Two
      value={value}
      onValueChange={(next, event) => {
        record("value", next);
        event.preventDefault();
        if (!event.defaultPrevented) value = next;
      }}
    />
  );
};

const Rendered = (trigger: AccordionTriggerProps) => (
  <Accordion onValueChange={(value) => record("value", value)}>
    <AccordionItem value="one" onOpenChange={(open) => record("open", open)}>
      <AccordionTrigger {...trigger}>Trigger 1</AccordionTrigger>
      <AccordionContent>Panel contents 1</AccordionContent>
    </AccordionItem>
    <AccordionItem value="two">
      <AccordionTrigger>Trigger 2</AccordionTrigger>
      <AccordionContent>Panel contents 2</AccordionContent>
    </AccordionItem>
  </Accordion>
);

export const RendersSpan = () => <Rendered nativeButton={false} render={<span />} />;
export const RendersButton = () => <Rendered render={<Button variant="outline" />} />;
export const RendersDisabled = () => <Rendered disabled render={<Button variant="outline" />} />;
export const RendersItem = () => (
  <Accordion>
    <AccordionItem value="one" render={<section />} class="data-open:underline" data-testid="section" onOpenChange={(open) => record("open", open)}>
      <AccordionTrigger nativeButton={false} render={<span />}>
        Trigger 1
      </AccordionTrigger>
      <AccordionContent>Panel contents 1</AccordionContent>
    </AccordionItem>
  </Accordion>
);
export function RendersFollowing() {
  let value = $state<string[]>([]);
  return (
    <div>
      <button type="button" onClick={() => (value = value.length ? [] : ["one"])}>
        Change
      </button>
      <Accordion value={value}>
        <AccordionItem value="one" render={<section />} data-testid="section">
          <AccordionTrigger render={<Button />}>Trigger 1</AccordionTrigger>
          <AccordionContent>Panel contents 1</AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

const Keyframes = (props: AccordionProps) => (
  <div data-testid="around">
    <style>{"@keyframes panel-slide-down { from { opacity: 0 } }"}</style>
    <Accordion {...props}>
      <AccordionItem value="one">
        <AccordionTrigger>Trigger 1</AccordionTrigger>
        <AccordionContent data-testid="panel" style="animation-duration:900ms;animation-name:panel-slide-down;animation-timing-function:linear;overflow:hidden">
          Panel contents 1
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  </div>
);
export const KeyframesOpen = () => <Keyframes defaultValue={["one"]} />;
export const KeyframesClosed = () => <Keyframes />;
