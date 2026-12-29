export default (root: HTMLElement) => {
  let dragged: HTMLElement | undefined
  let rows: HTMLElement[] = []
  let boxes: DOMRect[] = []
  let from = 0
  let to = 0
  let start = 0
  let byKeys = false
  let pointer = 0
  let first = 0
  let frame = 0

  const say = (text: string) => {
    root.querySelector("[aria-live]")!.textContent = text
  }
  const aim = (next: number) => {
    if (next === to) return
    to = next
    say(
      `Draggable item ${dragged!.dataset.row} was moved over droppable area ${rows[to].dataset.row}.`
    )
  }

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
    boxes = rows.map((row) => {
      const { left, top, width, height } = row.getBoundingClientRect()
      return new DOMRect(left, top + scrollY, width, height)
    })
    from = to = rows.indexOf(dragged)
    dragged.dataset.dragging = "true"
    handle.ariaPressed = "true"
    say(`Picked up draggable item ${dragged.dataset.row}.`)
  }

  const drag = () => {
    const offset = pointer + scrollY - start
    const middle = boxes[from].top + boxes[from].height / 2 + offset
    const distances = boxes.map((box) =>
      Math.abs(box.top + box.height / 2 - middle)
    )
    aim(distances.indexOf(Math.min(...distances)))
    shift(offset)
  }

  const scroll = () => {
    const edge = innerHeight / 5
    const past = Math.max(0, pointer - (innerHeight - edge)) + Math.min(0, pointer - edge)
    const before = scrollY
    if (past * (pointer - first) > 0)
      scrollBy({ top: (past / edge) * 30, behavior: "instant" })
    if (scrollY !== before) drag()
    frame = requestAnimationFrame(scroll)
  }

  const end = (drop: boolean) => {
    if (!dragged) return
    const row = dragged
    const target = rows[to]
    dragged = undefined
    cancelAnimationFrame(frame)
    say(
      drop
        ? `Draggable item ${row.dataset.row} was dropped over droppable area ${target.dataset.row}`
        : `Dragging was cancelled. Draggable item ${row.dataset.row} was dropped.`
    )
    delete row.dataset.dragging
    row.querySelector("[data-handle]")!.removeAttribute("aria-pressed")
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
    if (!handle || event.button !== 0 || !event.isPrimary) return
    end(false)
    byKeys = false
    begin(handle)
    pointer = first = event.clientY
    start = pointer + scrollY
    handle.setPointerCapture(event.pointerId)
    frame = requestAnimationFrame(scroll)
  })
  on("pointermove", (event) => {
    if (!dragged || byKeys || !event.isPrimary) return
    pointer = event.clientY
    drag()
  })
  on("pointerup", (event) => !byKeys && event.isPrimary && end(true))
  on("pointercancel", (event) => !byKeys && event.isPrimary && end(false))
  on("contextmenu", (event) => dragged && event.preventDefault())
  on("focusout", () => byKeys && end(false))
  on("keydown", (event) => {
    const handle = handleOf(event)
    if (!handle || (dragged && !byKeys)) return
    const lifted = dragged && byKeys
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault()
      if (lifted) return end(true)
      byKeys = true
      begin(handle)
    } else if (lifted && event.key === "Tab") {
      event.preventDefault()
      end(true)
    } else if (lifted && event.key === "Escape") {
      event.preventDefault()
      end(false)
    } else if (
      lifted &&
      (event.key === "ArrowDown" || event.key === "ArrowUp")
    ) {
      event.preventDefault()
      aim(
        Math.max(
          0,
          Math.min(rows.length - 1, to + (event.key === "ArrowDown" ? 1 : -1))
        )
      )
      rows[to].scrollIntoView({ block: "nearest" })
      shift(place())
    }
  })

  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Escape" || !dragged || byKeys) return
      event.preventDefault()
      end(false)
    },
    { signal: stop.signal }
  )
  for (const [target, name] of [
    [window, "resize"],
    [document, "visibilitychange"],
  ] as const)
    target.addEventListener(name, () => end(false), { signal: stop.signal })

  return () => {
    end(false)
    stop.abort()
  }
}
