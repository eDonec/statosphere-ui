import { Button } from "@statosphere/ui/button";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@statosphere/ui/hover-card";

export const Basic = () => (
  <div style="padding: 120px">
    <HoverCard>
      <HoverCardTrigger href="#there" delay={0} closeDelay={0}>
        Link
      </HoverCardTrigger>
      <HoverCardContent>
        <p>Card</p>
        <a href="#in">Inside</a>
      </HoverCardContent>
    </HoverCard>
    <button type="button" style="margin-left: 400px">
      Else
    </button>
  </div>
);

export const Default = () => (
  <div style="padding: 120px">
    <HoverCard>
      <HoverCardTrigger render={<Button variant="link" />}>Link</HoverCardTrigger>
      <HoverCardContent side="right" align="start" sideOffset={10} alignOffset={0}>
        Card
      </HoverCardContent>
    </HoverCard>
  </div>
);

export const Lines = () => (
  <div style="padding: 120px; width: 420px">
    <HoverCard>
      <HoverCardTrigger href="#there" delay={0} closeDelay={0} style={{ "line-height": "40px" }}>
        This is a long text that will wrap across multiple lines in the trigger element of the card
      </HoverCardTrigger>
      <HoverCardContent sideOffset={5} alignOffset={0} style={{ width: "80px", animation: "none", transition: "none" }}>
        Card
      </HoverCardContent>
    </HoverCard>
  </div>
);

export const Nested = () => (
  <div style="padding: 120px">
    <HoverCard>
      <HoverCardTrigger href="#there" delay={0} closeDelay={0}>
        Outer
      </HoverCardTrigger>
      <HoverCardContent>
        <HoverCard>
          <HoverCardTrigger href="#in" delay={0} closeDelay={0}>
            Inner
          </HoverCardTrigger>
          <HoverCardContent side="right">Deep</HoverCardContent>
        </HoverCard>
      </HoverCardContent>
    </HoverCard>
  </div>
);

export const Several = () => (
  <div style="padding: 120px; display: flex; gap: 60px">
    <HoverCard>
      <HoverCardTrigger href="#1">One</HoverCardTrigger>
      <HoverCardTrigger href="#2">Two</HoverCardTrigger>
      <HoverCardContent>Shared</HoverCardContent>
    </HoverCard>
  </div>
);

export const Opened = () => (
  <div style="padding: 120px">
    <HoverCard defaultOpen>
      <HoverCardTrigger href="#there">Link</HoverCardTrigger>
      <HoverCardContent>Card</HoverCardContent>
    </HoverCard>
  </div>
);

const mark = (id: string) => ({ "data-testid": id, lang: "fr", class: "author", style: { color: "rgb(0, 128, 0)" } });

export const Forwarded = () => (
  <HoverCard id="own">
    <HoverCardTrigger {...mark("trigger")} delay={0}>
      Link
    </HoverCardTrigger>
    <HoverCardContent {...mark("content")}>Content</HoverCardContent>
  </HoverCard>
);
