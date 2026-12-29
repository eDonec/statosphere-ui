import { Avatar, AvatarFallback, AvatarImage } from "@statosphere/ui/avatar";
import { record } from "../record";

export const Native = () => (
  <Avatar>
    <AvatarImage
      data-testid="image"
      alt="Jane Doe"
      crossorigin="anonymous"
      referrerpolicy="no-referrer"
      sizes="48px"
      src="/images/fallback.png"
      srcset="/images/avatar.png 1x, /images/avatar@2x.png 2x"
    />
    <AvatarFallback data-testid="fallback">JD</AvatarFallback>
  </Avatar>
);

export const SourceSetOnly = () => (
  <Avatar>
    <AvatarImage data-testid="image" alt="Jane Doe" sizes="48px" srcset="/images/avatar.png 1x" />
    <AvatarFallback data-testid="fallback">JD</AvatarFallback>
  </Avatar>
);

export const Plain = () => (
  <Avatar>
    <AvatarImage data-testid="image" alt="Jane Doe" src="/images/avatar.png" />
    <AvatarFallback data-testid="fallback">JD</AvatarFallback>
  </Avatar>
);

export const WithoutSource = () => (
  <Avatar>
    <AvatarImage data-testid="image" alt="Jane Doe" />
    <AvatarFallback data-testid="fallback">JD</AvatarFallback>
  </Avatar>
);

export function Removed() {
  let shown = $state(true);
  return (
    <div>
      <button type="button" onClick={() => (shown = false)}>
        Hide image
      </button>
      <Avatar>
        {shown && <AvatarImage data-testid="image" alt="Jane Doe" src="/images/avatar.png" />}
        <AvatarFallback data-testid="fallback">JD</AvatarFallback>
      </Avatar>
    </div>
  );
}

export function Changing() {
  let source = $state<string | null>(null);
  return (
    <div>
      <button type="button" onClick={() => (source = "/images/avatar.png")}>
        Show image
      </button>
      <button type="button" onClick={() => (source = "/images/other.png")}>
        Other image
      </button>
      <button type="button" onClick={() => (source = null)}>
        Hide image
      </button>
      <Avatar>
        <AvatarImage
          data-testid="image"
          alt="Jane Doe"
          class="transition-opacity duration-100 data-[status=error]:opacity-0 data-[status=loading]:opacity-0"
          src={source}
          onTransitionEnd={() => record("transitioned")}
          onLoadingStatusChange={(event) => record("status", event.detail)}
        />
        <AvatarFallback data-testid="fallback">JD</AvatarFallback>
      </Avatar>
    </div>
  );
}

export function Loading() {
  return (
    <div>
      <Avatar>
        <AvatarImage data-testid="image" alt="Jane Doe" src="/images/avatar.png" onLoadingStatusChange={(event) => record("status", event.detail)} />
        <AvatarFallback data-testid="fallback">JD</AvatarFallback>
      </Avatar>
    </div>
  );
}

export const Delayed = () => (
  <Avatar>
    <AvatarFallback data-testid="fallback" delay={1000}>
      JD
    </AvatarFallback>
  </Avatar>
);

export function ChangingDelay() {
  let delay = $state<number | null>(60_000);
  return (
    <div>
      <button type="button" onClick={() => (delay = null)}>
        Remove
      </button>
      <button type="button" onClick={() => (delay = 60_000)}>
        Restore
      </button>
      <Avatar>
        <AvatarFallback data-testid="fallback" delay={delay}>
          JD
        </AvatarFallback>
      </Avatar>
    </div>
  );
}

export function AddedDelay() {
  let delay = $state<number | null>(null);
  return (
    <div>
      <button type="button" onClick={() => (delay = 60_000)}>
        Add
      </button>
      <Avatar>
        <AvatarFallback data-testid="fallback" delay={delay}>
          JD
        </AvatarFallback>
      </Avatar>
    </div>
  );
}

export function Leaving() {
  let source = $state<string | null>("/images/avatar.png");
  return (
    <div>
      <button type="button" onClick={() => (source = null)}>
        Hide image
      </button>
      <Avatar>
        <AvatarImage
          data-testid="image"
          alt="Jane Doe"
          class="data-[status=error]:animate-out data-[status=error]:fade-out"
          src={source}
          onAnimationEnd={() => record("animated")}
        />
      </Avatar>
    </div>
  );
}

export const Rendered = () => (
  <Avatar id="jane" render={(props) => <a {...props} href="#jane" />}>
    <AvatarImage data-testid="image" alt="Jane Doe" src="/images/avatar.png" />
    <AvatarFallback data-testid="fallback">JD</AvatarFallback>
  </Avatar>
);
