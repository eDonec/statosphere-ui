export default (root: HTMLElement) => {
  const act = async (event: MouseEvent) => {
    const button = (event.target as Element).closest<HTMLElement>("[data-code-copy], [data-code-open]");
    const figure = button?.closest<HTMLElement>("[data-code]");
    if (!button || !figure) return;
    if ("codeOpen" in button.dataset) {
      for (const rest of figure.querySelectorAll<HTMLTemplateElement>("[data-code-rest]")) rest.replaceWith(rest.content);
      const open = figure.dataset["state"] !== "open";
      figure.dataset["state"] = open ? "open" : "closed";
      for (const each of figure.querySelectorAll<HTMLElement>("[data-code-open][aria-expanded]")) each.ariaExpanded = `${open}`;
      return;
    }
    const shown = [...figure.querySelectorAll("pre")].find((pre) => pre.offsetParent);
    await navigator.clipboard.writeText(shown?.textContent ?? "");
    button.dataset["copied"] = "true";
    setTimeout(() => delete button.dataset["copied"], 2000);
  };
  root.addEventListener("click", act);
  return () => root.removeEventListener("click", act);
};
