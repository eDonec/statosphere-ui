const actions: Record<string, (target: HTMLElement) => void> = {
  "show-modal": (target) => (target as HTMLDialogElement).open || (target as HTMLDialogElement).showModal(),
  close: (target) => (target as HTMLDialogElement).close(),
  "toggle-popover": (target) => target.togglePopover(),
  "show-popover": (target) => target.matches(":popover-open") || target.showPopover(),
  "hide-popover": (target) => target.hidePopover(),
};

function run(event: MouseEvent): void {
  const source = (event.target as Element).closest<HTMLButtonElement>("button[commandfor]");
  if (!source || source.disabled || event.defaultPrevented) return;
  const target = document.getElementById(source.getAttribute("commandfor")!);
  const command = source.getAttribute("command")!;
  if (target?.dispatchEvent(Object.assign(new Event("command", { cancelable: true }), { source, command }))) actions[command]?.(target);
}

let told = false;

function tellOfDialogs(): void {
  if (told) return;
  const dialog = document.createElement("dialog");
  dialog.onbeforetoggle = () => (told = true);
  dialog.show();
  if (told) return;
  told = true;
  const proto = HTMLDialogElement.prototype;
  const { showModal, close } = proto;
  const tell = (target: EventTarget, type: string, newState: string): boolean =>
    target.dispatchEvent(new ToggleEvent(type, { oldState: newState === "open" ? "closed" : "open", newState }));
  proto.showModal = function () {
    if (!this.open) {
      tell(this, "beforetoggle", "open");
      setTimeout(() => tell(this, "toggle", "open"));
    }
    showModal.call(this);
  };
  proto.close = function (value) {
    if (this.open) tell(this, "beforetoggle", "closed");
    close.call(this, value);
  };
  addEventListener(
    "cancel",
    (event) => {
      const { target } = event;
      if (!event.isTrusted || !(target instanceof HTMLDialogElement)) return;
      if (!event.cancelable) return void tell(target, "beforetoggle", "closed");
      event.preventDefault();
      event.stopImmediatePropagation();
      if (target.dispatchEvent(new Event("cancel", { cancelable: true }))) target.close();
    },
    true,
  );
  addEventListener("close", ({ target }) => target instanceof HTMLDialogElement && tell(target, "toggle", "closed"), true);
}

export default function olderBrowsers(): (() => void) | undefined {
  tellOfDialogs();
  if ("commandForElement" in HTMLButtonElement.prototype) return;
  addEventListener("click", run);
  return () => removeEventListener("click", run);
}
