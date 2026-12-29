import { Button } from "@statosphere/ui/button";
import { Collapsible, CollapsibleContent, type CollapsibleContentProps, type CollapsibleProps, CollapsibleTrigger } from "@statosphere/ui/collapsible";
import { SidebarMenuButton } from "@statosphere/ui/sidebar";
import { record } from "../record";

const styles = `
@keyframes panel-slide-down { from { height: 0 } to { height: var(--collapsible-panel-height) } }
@keyframes panel-slide-up { from { height: var(--collapsible-panel-height) } to { height: 0 } }
.moves { overflow: hidden; height: var(--collapsible-panel-height); transition: height 900ms linear }
.moves[data-starting-style], .moves[data-ending-style] { height: 0 }
.fades { overflow: hidden; height: var(--collapsible-panel-height); opacity: 1; transition: height 900ms linear, opacity 900ms linear }
.fades[data-starting-style], .fades[data-ending-style] { height: 0; opacity: 0 }
.animates { overflow: hidden; animation-duration: 923ms }
.animates[data-open] { animation-name: panel-slide-down }
.animates[data-closed] { animation-name: panel-slide-up }
.opens[data-open] { overflow: hidden; animation: panel-slide-down 900ms linear }
`;

const Case = ({ panel = {}, ...props }: CollapsibleProps & { panel?: CollapsibleContentProps }) => (
  <Collapsible data-testid="root" {...props}>
    <CollapsibleTrigger>Trigger</CollapsibleTrigger>
    <CollapsibleContent data-testid="panel" {...panel}>
      This is panel content
    </CollapsibleContent>
  </Collapsible>
);
const Styled = ({ look, ...props }: CollapsibleProps & { look: string; panel?: CollapsibleContentProps }) => (
  <div data-testid="around">
    <style>{styles}</style>
    <Case {...props} panel={{ class: look, ...props.panel }} />
  </div>
);

export const Closed = () => <Case />;
export const Open = () => <Case defaultOpen />;
export const PanelId = () => <Case defaultOpen panel={{ id: "custom-panel-id" }} />;
export const Found = () => <Case panel={{ hiddenUntilFound: true }} />;
export const Transition = () => <Styled look="moves" />;
export const TransitionOpen = () => <Styled look="moves" defaultOpen />;
export const TransitionFound = () => <Styled look="moves" panel={{ hiddenUntilFound: true }} />;
export const FadeFound = () => <Styled look="fades" panel={{ hiddenUntilFound: true }} />;
export const Animation = () => <Styled look="animates" />;
export const AnimationOpen = () => <Styled look="animates" defaultOpen />;
export const AnimationFound = () => <Styled look="animates" panel={{ hiddenUntilFound: true }} />;
export const AnimationOpening = () => <Styled look="opens" defaultOpen />;
export const AnimationInline = () => (
  <Styled look="" defaultOpen panel={{ style: "animation-duration:900ms;animation-name:panel-slide-down;animation-timing-function:linear;overflow:hidden" }} />
);

export const Forwarded = () => (
  <Collapsible data-testid="root" lang="fr" class="author" style="color:rgb(0, 128, 0)">
    <CollapsibleTrigger id="custom-trigger-id" data-testid="trigger" lang="fr" class="author" style="color:rgb(0, 128, 0)">
      Trigger
    </CollapsibleTrigger>
    <CollapsibleContent data-testid="panel" lang="fr" class="author" style="color:rgb(0, 128, 0)">
      Panel
    </CollapsibleContent>
  </Collapsible>
);

export const Render = () => (
  <Collapsible>
    <CollapsibleTrigger render={<Button variant="ghost" class="author" />}>Trigger</CollapsibleTrigger>
    <CollapsibleContent>This is panel content</CollapsibleContent>
  </Collapsible>
);

export const Nested = () => (
  <Collapsible defaultOpen>
    <CollapsibleTrigger>Outer</CollapsibleTrigger>
    <CollapsibleContent data-testid="outer">
      <Case />
    </CollapsibleContent>
  </Collapsible>
);

export function Disabled() {
  return (
    <div>
      <Collapsible disabled onOpenChange={(open) => record("open", open)}>
        <CollapsibleTrigger>Trigger</CollapsibleTrigger>
        <CollapsibleContent data-testid="panel">This is panel content</CollapsibleContent>
      </Collapsible>
    </div>
  );
}

export function Changes() {
  return (
    <div>
      <Collapsible onOpenChange={(open, event) => record("open", { open, type: event.type })}>
        <CollapsibleTrigger>Trigger</CollapsibleTrigger>
        <CollapsibleContent data-testid="panel" hiddenUntilFound>
          This is panel content
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}

const refuse = (open: boolean, event: Event) => {
  record("open", open);
  event.preventDefault();
};

export function RefusesOpen() {
  return (
    <div>
      <Collapsible onOpenChange={refuse}>
        <CollapsibleTrigger>Trigger</CollapsibleTrigger>
        <CollapsibleContent data-testid="panel">This is panel content</CollapsibleContent>
      </Collapsible>
    </div>
  );
}

export function RefusesClose() {
  return (
    <div>
      <Collapsible defaultOpen onOpenChange={refuse}>
        <CollapsibleTrigger>Trigger</CollapsibleTrigger>
        <CollapsibleContent data-testid="panel">This is panel content</CollapsibleContent>
      </Collapsible>
    </div>
  );
}

export function RefusesFound() {
  return (
    <div>
      <style>{styles}</style>
      <Collapsible
        onOpenChange={(open, event) => {
          record("open", open);
          if (event.type === "beforematch") event.preventDefault();
        }}
      >
        <CollapsibleTrigger>Trigger</CollapsibleTrigger>
        <CollapsibleContent data-testid="panel" class="moves" hiddenUntilFound>
          This is panel content
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}

export function Controlled() {
  let open = $state(false);
  return (
    <div>
      <Collapsible open={open} onOpenChange={(next) => (open = next)}>
        <CollapsibleTrigger>Trigger</CollapsibleTrigger>
        <CollapsibleContent data-testid="panel">This is panel content</CollapsibleContent>
      </Collapsible>
      <button type="button" onClick={() => (open = !open)}>
        Outside
      </button>
    </div>
  );
}

export function ControlledStill() {
  return (
    <div>
      <Collapsible open={false} onOpenChange={(open) => record("open", open)}>
        <CollapsibleTrigger>Trigger</CollapsibleTrigger>
        <CollapsibleContent data-testid="panel">This is panel content</CollapsibleContent>
      </Collapsible>
    </div>
  );
}

export const InsideAnother = () => (
  <Collapsible data-testid="root">
    <SidebarMenuButton class="w-fit" render={<CollapsibleTrigger />}>
      Trigger
    </SidebarMenuButton>
    <CollapsibleContent data-testid="panel">This is panel content</CollapsibleContent>
  </Collapsible>
);
