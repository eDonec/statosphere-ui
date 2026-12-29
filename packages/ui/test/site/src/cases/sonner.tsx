import { type SonnerPosition, toast } from "@statosphere/ui/lib/sonner";
import { Toaster } from "@statosphere/ui/sonner";

declare global {
  interface Window {
    sonner: typeof toast;
    said: string[];
  }
}

export const Late = () => (
  <>
    <Expose />
    <Toaster load="idle" />
    <Toaster id="second" load="idle" position="top-left" />
  </>
);

function Page({ position, dir, start = "light" }: { position?: SonnerPosition; dir?: "ltr" | "rtl"; start?: "light" | "dark" | "system" }) {
  let theme = $state(start);
  let closed = $state(false);
  let dismissed = $state(false);
  let named = $state(false);
  let finished = $state(false);
  const jsx = $ref<HTMLTemplateElement>();
  $effect(() => {
    window.sonner = toast;
    window.said = [];
  });
  const later = (): Promise<void> => new Promise((done) => setTimeout(done, 1000));
  return (
    <div>
      <button type="button" data-testid="theme-button" onClick={() => (theme = "dark")}>
        Change theme
      </button>
      <button type="button" data-testid="default-button" onClick={() => toast("My Toast")}>
        Render Toast
      </button>
      <button
        type="button"
        data-testid="promise"
        data-finally={finished ? "1" : "0"}
        onClick={() => toast.promise(later, { loading: "Loading...", success: "Loaded", error: "Error", finally: () => void (finished = true) })}
      >
        Render Promise Toast
      </button>
      <button
        type="button"
        data-testid="custom"
        onClick={() =>
          toast.custom((id) => {
            const node = jsx.content.firstElementChild!.cloneNode(true) as HTMLElement;
            node.querySelector("button")!.onclick = () => toast.dismiss(id);
            return node;
          })
        }
      >
        Render Custom Toast
      </button>
      <template ref={jsx}>
        <div>
          <h1>jsx</h1>
          <button type="button" data-testid="dismiss-button">
            Dismiss
          </button>
        </div>
      </template>
      <button type="button" data-testid="auto-close-toast-callback" onClick={() => toast("My Toast", { duration: 1000, onAutoClose: () => (closed = true) })}>
        Render Toast With onAutoClose callback
      </button>
      <button type="button" data-testid="dismiss-toast-callback" onClick={() => toast("My Toast", { onDismiss: () => (dismissed = true) })}>
        Dismiss toast callback
      </button>
      <button
        type="button"
        onClick={() => {
          named = true;
          toast("Toast with custom ARIA labels", { closeButton: true, onAutoClose: () => (named = false) });
        }}
      >
        With custom ARIA labels
      </button>
      {closed && <div data-testid="auto-close-el" />}
      {dismissed && <div data-testid="dismiss-el" />}
      <Toaster
        offset={32}
        position={position}
        dir={dir}
        theme={theme}
        containerAriaLabel={named ? "Notices" : "Notifications"}
        toastOptions={{
          actionButtonStyle: { "background-color": "rgb(219, 239, 255)" },
          cancelButtonStyle: "background-color: rgb(254, 226, 226)",
          closeButtonAriaLabel: named ? "Yeet the notice" : "Close toast",
        }}
      />
      <Toaster id="secondary" position="top-left" toastOptions={{ class: "secondary-toaster" }} />
    </div>
  );
}

export const Basic = () => <Page />;
export const TopLeft = () => <Page position="top-left" />;
export const Dark = () => <Page start="dark" />;
export const System = () => <Page start="system" />;
export const Rtl = () => <Page dir="rtl" />;
export const Ltr = () => <Page dir="ltr" />;

function Expose() {
  $effect(() => {
    window.sonner = toast;
    window.said = [];
  });
  return <span hidden />;
}

export const Plain = () => (
  <>
    <Expose />
    <Toaster />
  </>
);
export const Styled = () => (
  <>
    <Expose />
    <Toaster
      richColors
      closeButton
      expand
      gap={20}
      visibleToasts={2}
      duration={1000}
      hotkey={["ctrlKey", "KeyM"]}
      swipeDirections={["left"]}
      class="mine"
      style="--normal-bg: rgb(1, 2, 3)"
      toastOptions={{ class: "one", descriptionClass: "text", classNames: { toast: "two", title: "name", success: "good", closeButton: "x" } }}
      icons={{ close: <span data-testid="close-icon">x</span>, success: <span data-testid="success-icon">s</span> }}
    />
  </>
);
