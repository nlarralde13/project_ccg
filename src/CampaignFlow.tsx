import { useCallback, useEffect, useRef, useState } from 'react'
import { CombatArena } from './CombatArena'
import { STAGES, loadProgress, newProgress, saveProgress, signedInAccount, type Progress, type StageId } from './campaignProgress'
import { NeighborhoodMap } from './NeighborhoodMap'
import neighborArt from './art/neighbor.png'
import './campaign.css'

const INTRO = [
  { scene: 'living-room', title: 'The glory days', text: 'He spent another evening on the couch watching old baseball and polishing a trophy from a season nobody else remembered.' },
  { scene: 'alley', title: 'The crash', text: 'Something crashed out back. By the time he reached the window, a figure was ducking into the alley.' },
  { scene: 'alley', title: 'The pursuit', text: 'He took his old bat off the wall. It was the first time he’d used it outside the house in years.' },
  { scene: 'alley', title: 'The neighbor', text: 'It was the guy from next door. Before he could ask what happened, his neighbor lunged.' },
]

type Screen = 'menu' | 'intro' | 'combat' | 'map'

function Intro({ onFinish }: { onFinish: () => void }) {
  const [index, setIndex] = useState(0)
  const panel = INTRO[index]
  const last = index === INTRO.length - 1

  return (
    <main className="campaign-shell">
      <header className="campaign-header">
        <h1 data-screen-title tabIndex={-1}>Opening Story</h1>
        <button className="action action--secondary" onClick={onFinish}>Skip Intro</button>
      </header>
      <section className={`storyboard scene--${panel.scene}`} aria-label="Intro storyboard">
        <div className="story-caption" aria-live="polite" aria-atomic="true">
          <h2>{panel.title}</h2>
          <p>{panel.text}</p>
        </div>
      </section>
      <div className="story-controls">
        <p>Panel {index + 1} of {INTRO.length}</p>
        <button className="action action--primary" onClick={last ? onFinish : () => setIndex(index + 1)}>
          {last ? 'Enter Stage 1-1' : 'Next Panel'} <span aria-hidden="true">→</span>
        </button>
      </div>
    </main>
  )
}

export function CampaignFlow() {
  const [screen, setScreen] = useState<Screen>('menu')
  const [progress, setProgress] = useState(loadProgress)
  const [saveFailed, setSaveFailed] = useState(false)
  const content = useRef<HTMLDivElement>(null)

  useEffect(() => {
    content.current?.querySelector<HTMLElement>('[data-screen-title]')?.focus()
  }, [screen])

  const recordProgress = useCallback((next: Progress) => {
    setSaveFailed(!saveProgress(next))
    setProgress(next)
  }, [])

  const arrive = useCallback((stage: StageId) => {
    if (progress) recordProgress({ ...progress, position: stage })
  }, [progress, recordProgress])

  function beginCampaign() {
    if (progress && !window.confirm('Start a new game and erase the current campaign progress?')) return
    recordProgress(newProgress())
    setScreen('intro')
  }

  function continueCampaign() {
    if (!progress) return
    if (progress.completedStages.includes('1-1')) setScreen('map')
    else setScreen(progress.introSeen ? 'combat' : 'intro')
  }

  function finishIntro() {
    if (!progress) return
    recordProgress({ ...progress, introSeen: true })
    setScreen('combat')
  }

  function clearOpeningStage() {
    if (!progress) return
    const completedStages = progress.completedStages.includes('1-1')
      ? progress.completedStages : [...progress.completedStages, '1-1' as const]
    recordProgress({ ...progress, completedStages, position: '1-1' })
  }

  const openMenu = () => setScreen('menu')

  return (
    <div ref={content}>
      {screen === 'menu' && (
        <main className="campaign-shell">
          <section className="title-screen scene--alley">
            <div className="title-content">
              <h1 data-screen-title tabIndex={-1}>Unsportsmanlike <span>Conduct</span></h1>
              <p>Stagnant Island</p>
              <div className="title-actions">
                <button className="action action--primary" onClick={beginCampaign}>New Game <span aria-hidden="true">→</span></button>
                <button className="action action--secondary" disabled={!progress} onClick={continueCampaign}>Continue <span aria-hidden="true">→</span></button>
                {signedInAccount && <form method="post" action="/logout"><button className="action action--secondary" type="submit">Sign out</button></form>}
              </div>
            </div>
          </section>
        </main>
      )}
      {screen === 'intro' && <Intro onFinish={finishIntro} />}
      {screen === 'combat' && <CombatArena stage={STAGES[0]} enemyArt={neighborArt} onVictory={clearOpeningStage} onContinue={() => setScreen('map')} onMenu={openMenu} />}
      {screen === 'map' && progress && (
        <NeighborhoodMap progress={progress} onArrive={arrive} onEnter={() => setScreen('combat')} onMenu={openMenu} />
      )}
      {saveFailed && <p className="save-warning" role="status">Progress could not be saved in this browser.</p>}
    </div>
  )
}
