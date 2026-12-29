import type { Children } from "statosphere";
import { type ToastManager, type ToastObject, createToastManager, toast } from "@statosphere/ui/lib/toast";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@statosphere/ui/dialog";
import { type SwipeDirection, Toast, ToastAction, ToastClose, ToastContent, ToastDescription, ToastProvider, ToastTitle, ToastViewport, Toaster, type ToasterProps } from "@statosphere/ui/toast";

declare global {
  interface Window {
    toasts: Record<string, ToastManager>;
    log: string[];
  }
}

const second = createToastManager("second");

function Expose() {
  $effect(() => {
    window.toasts = { toast, second };
    window.log = [];
  });
  return <span hidden />;
}

function Sample({ children, ...props }: ToasterProps & { children?: Children }) {
  return (
    <>
      <Expose />
      <button type="button">Before</button>
      <button type="button">After</button>
      {children}
      <Toaster {...props} />
    </>
  );
}

export const Basic = () => <Sample />;
export const Late = () => (
  <>
    <Expose />
    <Toaster load="idle" timeout={0} />
  </>
);
export const Untimed = () => <Sample timeout={0} />;
export const Limited = () => <Sample limit={2} timeout={0} />;
export const Short = () => (
  <ToastProvider timeout={1000}>
    <Sample />
  </ToastProvider>
);
export const Two = () => (
  <>
    <Sample timeout={0} />
    <Toaster toastManager={second} timeout={0} data-testid="second" class="sm:start-4 sm:end-auto" />
  </>
);
export const Rtl = () => (
  <div dir="rtl">
    <Sample timeout={0} />
  </div>
);
export const InDialog = () => (
  <Sample timeout={0}>
    <Dialog>
      <DialogTrigger>Open</DialogTrigger>
      <DialogContent>
        <DialogTitle>Dialog</DialogTitle>
        <button type="button">Inside</button>
      </DialogContent>
    </Dialog>
  </Sample>
);

function Limit() {
  let limit = $state(1);
  return (
    <div>
      <button type="button" onClick={() => (limit += 1)}>
        More
      </button>
      <Toaster limit={limit} timeout={0} />
    </div>
  );
}
export const LimitFollows = () => (
  <>
    <Expose />
    <Limit />
  </>
);

function Own({ ways }: { ways?: readonly SwipeDirection[] }) {
  let toasts = $state<ToastObject[]>([]);
  return (
    <ToastViewport onToasts={(next) => (toasts = next)} timeout={0} class="custom-viewport" id="own-viewport" title="Mine" style="letter-spacing: 1px">
      {toasts.map((item) => (
        <Toast key={item.id} toast={item} swipeDirection={ways} class="custom-toast" title="Mine" style="letter-spacing: 1px" data-key={item.updateKey}>
          <ToastContent class="custom-content" title="Mine" style="letter-spacing: 1px">
            <div>
              <ToastTitle class="custom-title" id={`own-${item.id}`} title="Mine" style="letter-spacing: 1px">
                {item.title ?? ""}
              </ToastTitle>
              <ToastDescription class="custom-description" title="Mine" style="letter-spacing: 1px">
                {item.description ?? ""}
              </ToastDescription>
              <span data-swipe-ignore="">Ignored</span>
              <span data-base-ui-swipe-ignore="">Ignored too</span>
              <input type="text" aria-label="Field" />
            </div>
            <ToastAction class="custom-action" title="Mine" style="letter-spacing: 1px">
              Act
            </ToastAction>
            <ToastClose class="custom-close" title="Mine" style="letter-spacing: 1px">
              Close
            </ToastClose>
          </ToastContent>
        </Toast>
      ))}
    </ToastViewport>
  );
}

const Owned = ({ ways }: { ways?: readonly SwipeDirection[] }) => (
  <>
    <Expose />
    <Own ways={ways} />
  </>
);
export const Composed = () => <Owned />;
export const Still = () => <Owned ways={[]} />;
export const Up = () => <Owned ways={["up"]} />;
export const Down = () => <Owned ways={["down"]} />;
export const Left = () => <Owned ways={["left"]} />;
export const Right = () => <Owned ways={["right"]} />;
export const UpRight = () => <Owned ways={["up", "right"]} />;
export const LeftRight = () => <Owned ways={["right", "left"]} />;
export const UpDown = () => <Owned ways={["up", "down"]} />;
