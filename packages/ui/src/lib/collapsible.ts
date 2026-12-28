const height = "--collapsible-panel-height";

const part = <Kind extends HTMLElement>(root: HTMLElement, name: string) =>
  [...root.querySelectorAll<Kind>(`[data-collapsible-${name}]`)].find((element) => element.closest("[data-collapsible]") === root);

const settled = async (panel: HTMLElement) => {
  for (let running = panel.getAnimations(); running.length; running = panel.getAnimations().filter(({ playState }) => playState !== "finished")) {
    await Promise.allSettled(running.map(({ finished }) => finished));
  }
};

export async function show(root: HTMLElement, open: boolean, instant = false): Promise<void> {
  const trigger = part(root, "trigger");
  const panel = part(root, "panel");
  if (trigger) {
    trigger.ariaExpanded = `${open}`;
    trigger.toggleAttribute("data-panel-open", open);
    if (open && panel) trigger.setAttribute("aria-controls", panel.id);
    else trigger.removeAttribute("aria-controls");
  }
  if (!panel || panel.hasAttribute("data-open") === open) return;
  panel.hidden = false;
  if (!open) {
    panel.style.setProperty(height, `${panel.scrollHeight}px`);
    panel.removeAttribute("data-still");
    void panel.offsetHeight;
  }
  panel.toggleAttribute("data-still", instant);
  panel.toggleAttribute("data-open", open);
  panel.toggleAttribute("data-closed", !open);
  panel.toggleAttribute("data-starting-style", open && !instant);
  panel.toggleAttribute("data-ending-style", !open);
  if (open) {
    panel.style.setProperty(height, `${panel.scrollHeight}px`);
    await new Promise(requestAnimationFrame);
    panel.removeAttribute("data-starting-style");
  }
  await settled(panel);
  if (panel.hasAttribute("data-open") !== open) return;
  if (open) {
    panel.style.setProperty(height, "auto");
    panel.toggleAttribute("data-still", true);
  } else if ("found" in panel.dataset) {
    panel.setAttribute("hidden", "until-found");
  } else {
    panel.hidden = true;
    panel.removeAttribute("data-ending-style");
  }
}
