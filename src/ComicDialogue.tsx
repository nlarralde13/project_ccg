import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import type { BubblePosition, ComicPanel } from './openingStory'

const DRAFT_KEY = 'unsportsmanlike-conduct.bubble-positions'
const clampPercent = (value: number) => Math.min(100, Math.max(0, Math.round(value)))

function loadBubbleDrafts(): Record<string, BubblePosition> {
  if (!import.meta.env.DEV) return {}
  try {
    const drafts: unknown = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? '{}')
    if (!drafts || typeof drafts !== 'object') return {}
    return Object.fromEntries(Object.entries(drafts).filter(([, point]) =>
      point && Number.isFinite(point.x) && Number.isFinite(point.y)))
  } catch {
    return {}
  }
}

export function ComicDialogue({ title, panels, finishLabel, skipLabel, onFinish, onSkip }: {
  title: string
  panels: readonly ComicPanel[]
  finishLabel: string
  skipLabel: string
  onFinish: () => void
  onSkip: () => void
}) {
  const [panelIndex, setPanelIndex] = useState(0)
  const [beatIndex, setBeatIndex] = useState(0)
  const [editing, setEditing] = useState(false)
  const [drafts, setDrafts] = useState(loadBubbleDrafts)
  const drag = useRef<{ pointer: number; x: number; y: number; anchor: BubblePosition; bounds: DOMRect } | null>(null)
  const panel = panels[panelIndex]
  const beat = panel.beats[beatIndex]
  const draftId = `${title}:${panel.title}:${beatIndex}`
  const position = beat.kind === 'speech' ? drafts[draftId] ?? beat.position : null
  const lastBeat = beatIndex === panel.beats.length - 1
  const lastPanel = panelIndex === panels.length - 1

  useEffect(() => {
    if (!import.meta.env.DEV) return
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(drafts)) } catch { /* Keep the draft in memory. */ }
  }, [drafts])

  function advance() {
    if (!lastBeat) setBeatIndex(beatIndex + 1)
    else if (lastPanel) onFinish()
    else {
      setPanelIndex(panelIndex + 1)
      setBeatIndex(0)
    }
  }

  function previous() {
    if (beatIndex > 0) setBeatIndex(beatIndex - 1)
    else if (panelIndex > 0) {
      setPanelIndex(panelIndex - 1)
      setBeatIndex(panels[panelIndex - 1].beats.length - 1)
    }
  }

  function placeBubble(next: BubblePosition) {
    if (!Number.isFinite(next.x) || !Number.isFinite(next.y)) return
    setDrafts((current) => ({ ...current, [draftId]: { x: clampPercent(next.x), y: clampPercent(next.y) } }))
  }

  function resetBubble() {
    setDrafts((current) => {
      const next = { ...current }
      delete next[draftId]
      return next
    })
  }

  function startDrag(event: PointerEvent<HTMLParagraphElement>) {
    const layer = event.currentTarget.parentElement
    if (!editing || !position || !layer || !event.isPrimary || event.button !== 0) return
    drag.current = {
      pointer: event.pointerId, x: event.clientX, y: event.clientY,
      anchor: position, bounds: layer.getBoundingClientRect(),
    }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function moveBubble(event: PointerEvent<HTMLParagraphElement>) {
    const start = drag.current
    if (!start || start.pointer !== event.pointerId) return
    placeBubble({
      x: start.anchor.x + 100 * (event.clientX - start.x) / start.bounds.width,
      y: start.anchor.y + 100 * (event.clientY - start.y) / start.bounds.height,
    })
  }

  function endDrag(event: PointerEvent<HTMLParagraphElement>) {
    if (drag.current?.pointer === event.pointerId) drag.current = null
  }

  return (
    <main className="campaign-shell comic-dialogue-shell">
      <header className="campaign-header">
        <h1 data-screen-title tabIndex={-1}>{title}</h1>
        <div className="comic-header-actions">
          {import.meta.env.DEV && (
            <button className="action action--secondary" aria-pressed={editing} onClick={() => setEditing(!editing)}>Edit bubbles</button>
          )}
          <button className="action action--secondary" onClick={onSkip}>{skipLabel}</button>
        </div>
      </header>
      <section className="storyboard" aria-label={panel.title}>
        <div className="comic-art">
          <img className="comic-background" src={panel.art} alt={panel.description} />
          {panel.characters?.map(({ art, side }) => (
            <img key={side} className={`comic-character comic-character--${side}`} src={art} alt="" />
          ))}
          {panel.effect && <strong className="comic-sound">{panel.effect}</strong>}
          <div aria-live="polite" aria-atomic="true" className="speech-layer">
            {beat.kind === 'speech' && position && (
              <p className={`speech-bubble speech-bubble--${beat.side}${editing ? ' speech-bubble--editable' : ''}`}
                style={{ '--speech-x': position.x, '--speech-y': position.y } as CSSProperties}
                onPointerDown={startDrag} onPointerMove={moveBubble} onPointerUp={endDrag}
                onPointerCancel={endDrag} onLostPointerCapture={endDrag}>
                <strong className="speech-speaker">{beat.speaker}</strong>
                {beat.text}
              </p>
            )}
          </div>
        </div>
        <div className="comic-dialogue" aria-live="polite" aria-atomic="true">
          <h2>{panel.title}</h2>
          {beat.kind === 'narration' && <p className="story-caption">{beat.text}</p>}
        </div>
      </section>
      {editing && position && (
        <div className="bubble-editor" aria-label="Speech bubble placement">
          <label>X (%) <input type="number" min="0" max="100" value={position.x}
            onChange={(event) => placeBubble({ ...position, x: event.currentTarget.valueAsNumber })} /></label>
          <label>Y (%) <input type="number" min="0" max="100" value={position.y}
            onChange={(event) => placeBubble({ ...position, y: event.currentTarget.valueAsNumber })} /></label>
          <button className="action action--secondary" disabled={!drafts[draftId]} onClick={resetBubble}>Reset position</button>
        </div>
      )}
      <div className="story-controls">
        <p>{panels.length > 1 ? `Panel ${panelIndex + 1} of ${panels.length}` : `Line ${beatIndex + 1} of ${panel.beats.length}`}</p>
        <div className="comic-header-actions">
          {editing && <button className="action action--secondary" disabled={panelIndex === 0 && beatIndex === 0} onClick={previous}>Back</button>}
          <button className="action action--primary" onClick={advance}>
            {lastBeat ? (lastPanel ? finishLabel : 'Next Panel') : 'Next Line'} <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </main>
  )
}
