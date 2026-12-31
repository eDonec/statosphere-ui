export default (root: HTMLElement) => {
  const act = async (event: MouseEvent) => {
    const button = (event.target as Element).closest<HTMLElement>("[data-code-copy], [data-code-open], [data-code-page]");
    const figure = button?.closest<HTMLElement>("[data-code]");
    const page = button?.dataset["codePage"];
    if (!button || !(figure || page)) return;
    if (figure && "codeOpen" in button.dataset) {
      for (const rest of figure.querySelectorAll<HTMLTemplateElement>("[data-code-rest]")) rest.replaceWith(rest.content);
      const open = figure.dataset["state"] !== "open";
      figure.dataset["state"] = open ? "open" : "closed";
      for (const each of figure.querySelectorAll<HTMLElement>("[data-code-open][aria-expanded]")) each.ariaExpanded = `${open}`;
      return;
    }
    if (figure) await navigator.clipboard.writeText([...figure.querySelectorAll("pre")].find((pre) => pre.offsetParent)?.textContent ?? "");
    else await navigator.clipboard.write([new ClipboardItem({ "text/plain": fetch(page!).then(async (answer) => new Blob([await answer.text()], { type: "text/plain" })) })]);
    button.dataset["copied"] = "true";
    setTimeout(() => delete button.dataset["copied"], 2000);
  };
  root.addEventListener("click", act);
  return () => root.removeEventListener("click", act);
};
