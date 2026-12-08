import { useCallback, useEffect, useRef, useState } from 'react'
import { CombatArena } from './CombatArena'
import { ComicDialogue } from './ComicDialogue'
import { STAGES, loadProgress, newProgress, saveProgress, signedInAccount, type Progress, type StageId } from './campaignProgress'
import { NeighborhoodMap } from './NeighborhoodMap'
import heroArt from './art/hero.png'
import panhandlerArt from './art/panhandler.png'
import { ALLEY_DIALOGUE, OPENING_STORY } from './openingStory'
import './campaign.css'

type Screen = 'menu' | 'intro' | 'alley' | 'opening-combat' | 'combat' | 'map'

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

  function startOpeningFight() {
    if (!progress) return
    recordProgress({ ...progress, introSeen: true })
    setScreen('opening-combat')
  }

  function clearOpeningStage() {
    if (!progress) return
    const completedStages = progress.completedStages.includes('1-1')
      ? progress.completedStages : [...progress.completedStages, '1-1' as const]
    recordProgress({ ...progress, completedStages, position: '1-1' })
  }

  const openMenu = () => setScreen('menu')
  const openAlley = () => setScreen('alley')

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
      {screen === 'intro' && (
        <ComicDialogue title="Opening Story" panels={OPENING_STORY} finishLabel="Enter the Alley" skipLabel="Skip Intro"
          onFinish={openAlley} onSkip={openAlley} />
      )}
      {screen === 'alley' && (
        <ComicDialogue title="Stage 1-1 · The Alley" panels={ALLEY_DIALOGUE} finishLabel="Start Combat" skipLabel="Skip Dialogue"
          onFinish={startOpeningFight} onSkip={startOpeningFight} />
      )}
      {(screen === 'combat' || screen === 'opening-combat') && (
        <CombatArena stage={STAGES[0]} heroArt={heroArt} enemyArt={panhandlerArt} startImmediately={screen === 'opening-combat'}
          onVictory={clearOpeningStage} onContinue={() => setScreen('map')} onMenu={openMenu} />
      )}
      {screen === 'map' && progress && (
        <NeighborhoodMap progress={progress} onArrive={arrive} onEnter={() => setScreen('combat')} onMenu={openMenu} />
      )}
      {saveFailed && <p className="save-warning" role="status">Progress could not be saved in this browser.</p>}
    </div>
  )
}
