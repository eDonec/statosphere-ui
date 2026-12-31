export default (box: HTMLElement) => {
  const stop = new AbortController();
  const { signal } = stop;
  const body = box.querySelector("tbody")!;
  const rows = [...body.rows];
  const search = box.querySelector("input")!;
  const kind = box.querySelector("select")!;
  const said = box.querySelector("[role=status]")!;

  const show = () => {
    const wanted = search.value.trim().toLowerCase();
    let count = 0;
    for (const row of rows) {
      const fits = row.cells[0]!.textContent!.toLowerCase().includes(wanted) && (!kind.value || row.dataset.kinds!.split(" ").includes(kind.value));
      row.hidden = !fits;
      if (fits) count += 1;
    }
    said.textContent = `${count} component${count === 1 ? "" : "s"}`;
  };

  search.addEventListener("input", show, { signal });
  kind.addEventListener("change", show, { signal });
  for (const button of box.querySelectorAll<HTMLElement>("[data-sort]"))
    button.addEventListener(
      "click",
      () => {
        const head = button.closest("th")!;
        const by = button.dataset.sort!;
        const down = head.ariaSort === "ascending";
        for (const other of head.parentElement!.children) other.removeAttribute("aria-sort");
        head.ariaSort = down ? "descending" : "ascending";
        const sign = down ? -1 : 1;
        rows.sort((a, b) => {
          if (by === "name") return sign * a.dataset.name!.localeCompare(b.dataset.name!);
          const [one, two] = [a.dataset[by], b.dataset[by]];
          return one && two ? sign * (Number(one) - Number(two)) : Number(!one) - Number(!two);
        });
        body.append(...rows);
      },
      { signal },
    );
  show();
  return () => stop.abort();
};
