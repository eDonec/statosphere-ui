export default (root: HTMLElement) => {
  let dragged: HTMLElement | undefined
  let rows: HTMLElement[] = []
  let boxes: DOMRect[] = []
  let from = 0
  let to = 0
  let start = 0
  let byKeys = false

  const shift = (offset: number) => {
    const height = boxes[from].height
    rows.forEach((row, index) => {
      const makesRoom =
        index > from && index <= to ? -height : index < from && index >= to ? height : 0
      row.style.transition = row === dragged && !byKeys ? "" : "transform 200ms ease"
      row.style.translate = `0 ${row === dragged ? offset : makesRoom}px`
    })
  }

  const place = () =>
    to > from
      ? boxes[to].bottom - boxes[from].bottom
      : boxes[to].top - boxes[from].top

  const begin = (handle: HTMLElement) => {
    dragged = handle.closest<HTMLElement>("[data-row]")!
    rows = [...root.querySelectorAll<HTMLElement>("[data-row]")].filter(
      (row) => row.offsetParent
    )
    boxes = rows.map((row) => row.getBoundingClientRect())
    from = to = rows.indexOf(dragged)
    dragged.dataset.dragging = "true"
  }

  const end = (drop: boolean) => {
    if (!dragged) return
    const row = dragged
    const target = rows[to]
    dragged = undefined
    delete row.dataset.dragging
    for (const one of rows) {
      one.style.transition = ""
      one.style.translate = ""
    }
    if (!drop || from === to) return
    root.dispatchEvent(
      new CustomEvent("rowmove", {
        bubbles: true,
        detail: { from: row.dataset.row, to: target.dataset.row },
      })
    )
    if (byKeys) row.querySelector<HTMLElement>("[data-handle]")?.focus()
  }

  const handleOf = (event: Event) =>
    (event.target as Element).closest<HTMLElement>("[data-handle]")

  const stop = new AbortController()
  const on = <Name extends keyof HTMLElementEventMap>(
    name: Name,
    listener: (event: HTMLElementEventMap[Name]) => void
  ) => root.addEventListener(name, listener, { signal: stop.signal })

  on("pointerdown", (event) => {
    const handle = handleOf(event)
    if (!handle || event.button !== 0) return
    end(false)
    byKeys = false
    begin(handle)
    start = event.clientY
    handle.setPointerCapture(event.pointerId)
  })
  on("pointermove", (event) => {
    if (!dragged || byKeys) return
    const offset = event.clientY - start
    const middle = boxes[from].top + boxes[from].height / 2 + offset
    const distances = boxes.map((box) =>
      Math.abs(box.top + box.height / 2 - middle)
    )
    to = distances.indexOf(Math.min(...distances))
    shift(offset)
  })
  on("pointerup", () => !byKeys && end(true))
  on("pointercancel", () => !byKeys && end(false))
  on("focusout", () => byKeys && end(false))
  on("keydown", (event) => {
    const handle = handleOf(event)
    if (!handle) return
    const lifted = dragged && byKeys
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault()
      if (lifted) return end(true)
      byKeys = true
      begin(handle)
    } else if (lifted && event.key === "Escape") {
      event.preventDefault()
      end(false)
    } else if (
      lifted &&
      (event.key === "ArrowDown" || event.key === "ArrowUp")
    ) {
      event.preventDefault()
      to = Math.max(
        0,
        Math.min(rows.length - 1, to + (event.key === "ArrowDown" ? 1 : -1))
      )
      shift(place())
    }
  })

  return () => {
    end(false)
    stop.abort()
  }
}
