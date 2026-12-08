import { useRef, useState, type MouseEvent, type PointerEvent } from 'react'

const DRAG_THRESHOLD = 6

type DragStart = {
  card: number
  id: number
  x: number
  y: number
  width: number
  height: number
  gripX: number
  gripY: number
  moved: boolean
}

export function useCardDrag(playCard: (card: number) => void) {
  const arena = useRef<HTMLDivElement>(null)
  const pointer = useRef<DragStart | null>(null)
  const suppressClick = useRef(false)
  const [drag, setDrag] = useState<{
    card: number
    overArena: boolean
    style: { left: number; top: number; width: number; height: number }
  } | null>(null)

  function isOverArena(x: number, y: number) {
    return arena.current?.contains(document.elementFromPoint(x, y)) ?? false
  }

  function onPointerDown(event: PointerEvent<HTMLButtonElement>, card: number) {
    if (!event.isPrimary || event.button !== 0 || pointer.current) return
    suppressClick.current = false
    const { offsetWidth: width, offsetHeight: height } = event.currentTarget
    const bounds = event.currentTarget.getBoundingClientRect()
    pointer.current = {
      card,
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      width,
      height,
      gripX: (event.clientX - bounds.left) * width / bounds.width,
      gripY: (event.clientY - bounds.top) * height / bounds.height,
      moved: false,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function onPointerMove(event: PointerEvent<HTMLButtonElement>) {
    const start = pointer.current
    if (!start || start.id !== event.pointerId) return

    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (!start.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return
    start.moved = true
    setDrag({
      card: start.card,
      overArena: isOverArena(event.clientX, event.clientY),
      style: {
        left: event.clientX - start.gripX,
        top: event.clientY - start.gripY,
        width: start.width,
        height: start.height,
      },
    })
  }

  function finishPointer(event: PointerEvent<HTMLButtonElement>) {
    const start = pointer.current
    if (!start || start.id !== event.pointerId) return

    if (event.type !== 'pointerup') {
      suppressClick.current = true
    } else {
      const { clientX: x, clientY: y, currentTarget } = event
      const moved = start.moved || Math.hypot(x - start.x, y - start.y) >= DRAG_THRESHOLD
      const overCard = currentTarget.contains(document.elementFromPoint(x, y))
      const touchTap = event.pointerType === 'touch' && !moved && overCard
      // Pointer capture can send a click back to the card even after a drop elsewhere.
      suppressClick.current = moved || !overCard || touchTap
      if (touchTap || (moved && isOverArena(x, y))) playCard(start.card)
    }

    pointer.current = null
    setDrag(null)
  }

  function onClick(event: MouseEvent<HTMLButtonElement>, card: number) {
    if (pointer.current || (event.detail !== 0 && suppressClick.current)) return
    playCard(card)
  }

  return { arena, drag, onPointerDown, onPointerMove, finishPointer, onClick }
}
