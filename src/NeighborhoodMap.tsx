import { useEffect, useState, type CSSProperties } from 'react'
import { STAGES, visibleStages, type Progress, type StageId } from './campaignProgress'

const WALK_TIME = 600

export function NeighborhoodMap({ progress, onArrive, onEnter, onMenu }: {
  progress: Progress
  onArrive: (stage: StageId) => void
  onEnter: () => void
  onMenu: () => void
}) {
  const [destination, setDestination] = useState<StageId | null>(null)
  const currentIndex = STAGES.findIndex((stage) => stage.id === progress.position)
  const currentStage = STAGES[currentIndex]
  const position = STAGES.find((stage) => stage.id === (destination ?? progress.position)) ?? STAGES[0]
  const revealed = visibleStages(progress)
  const tokenStyle = {
    left: `${position.x}%`, top: `${position.y}%`,
    '--walk-time': `${WALK_TIME}ms`,
    '--origin-x': `${currentStage.x}%`, '--origin-y': `${currentStage.y}%`,
    '--corner-x': `${Math.min(currentStage.x, position.x)}%`,
    '--corner-y': `${currentStage.x < position.x ? position.y : currentStage.y}%`,
  } as CSSProperties

  useEffect(() => {
    if (!destination) return
    const timer = window.setTimeout(() => {
      onArrive(destination)
      setDestination(null)
    }, WALK_TIME)
    return () => window.clearTimeout(timer)
  }, [destination, onArrive])

  function moveTo(stage: StageId) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) onArrive(stage)
    else setDestination(stage)
  }

  return (
    <main className="campaign-shell">
      <header className="campaign-header">
        <h1 data-screen-title tabIndex={-1}>Stagnant Island</h1>
        <button className="action action--secondary" onClick={onMenu}>Main Menu</button>
      </header>
      <section className="map-board" aria-label="Neighborhood map">
        <div className="map-city" aria-hidden="true" />
        <div className="map-fog" aria-hidden="true" />
        {revealed.slice(1).map((stage, index) => {
          const previous = revealed[index]
          return <div className={`map-path${stage.y > previous.y ? ' map-path--down' : ''}`} key={stage.id} aria-hidden="true" style={{
            left: `${previous.x}%`, top: `${Math.min(previous.y, stage.y)}%`, width: `${stage.x - previous.x}%`, height: `${Math.abs(previous.y - stage.y)}%`,
          }} />
        })}
        {revealed.map((stage, index) => {
          const current = stage.id === progress.position
          const cleared = progress.completedStages.includes(stage.id)
          const name = 'name' in stage ? stage.name : `Stage ${stage.id}`
          return (
            <button className={`map-node${cleared ? ' map-node--cleared' : ''}`} key={stage.id}
              style={{ left: `${stage.x}%`, top: `${stage.y}%` }} aria-current={current ? 'location' : undefined}
              aria-label={`${stage.id} ${name}, ${cleared ? 'completed' : 'available'}`}
              disabled={!!destination || current || Math.abs(currentIndex - index) !== 1}
              onClick={() => moveTo(stage.id)}>
              {stage.id}
            </button>
          )
        })}
        <div className={`map-token${destination ? ' map-token--walking' : ''}`} aria-hidden="true" style={tokenStyle} />
      </section>
      <div className="map-details">
        <div>
          <h2>{position.id} · {'name' in position ? position.name : 'Unknown location'}</h2>
          <p role="status">{destination ? 'On the move…' : position.id === '1-1' ? 'Stage complete' : 'The route ends here for now.'}</p>
        </div>
        {!destination && progress.position === '1-1' && <button className="action action--primary" onClick={onEnter}>Replay 1-1</button>}
      </div>
    </main>
  )
}
