import type { CSSProperties } from 'react'
import backStopArt from './art/back-stop.png'
import trashCanLidArt from './art/rusty-trash-can-lid.png'
import strikeBatArt from './art/strike-bat.png'
import {
  CARDS,
  ENEMY_CARD_LIMIT,
  ENEMY_DECK_SIZE,
  ENEMY_MAX_HP,
  PLAYER_HAND_SIZE,
  PLAYER_MAX_HP,
  PLAYER_START_DECK_SIZE,
  TURN_STAMINA,
  type CardKind,
} from './combat'
import { useCardDrag } from './useCardDrag'
import { COMBAT_TIMING, useCombatSequence } from './useCombatSequence'

const cardArt: Partial<Record<CardKind, string>> = { strike: strikeBatArt, block: backStopArt, lid: trashCanLidArt }

function FighterStatus({
  name,
  hp,
  maxHp,
  deckSize,
  block,
  side,
}: {
  name: string
  hp: number
  maxHp: number
  deckSize: number
  block: number
  side: 'player' | 'enemy'
}) {
  return (
    <section className={`fighter fighter--${side}`} aria-label={name}>
      <div className="fighter-heading">
        <h2>{name}</h2>
        <span className="health-value">{hp} <span>/ {maxHp} HP</span></span>
      </div>
      <div className="health-meter" role="meter" aria-valuemin={0} aria-valuemax={maxHp} aria-valuenow={hp} aria-label={`${name} health`}>
        <span aria-hidden="true" style={{ transform: `scaleX(${hp / maxHp})` }} />
      </div>
      <div className="fighter-details">
        <p className="deck-count">{deckSize}-card deck</p>
        <p className="block-value" aria-label={`${name} Block`}>{block} Block</p>
      </div>
    </section>
  )
}

function CardFace({ kind }: { kind: CardKind }) {
  const card = CARDS[kind]
  const art = cardArt[kind]

  return (
    <>
      <span className="card-cost">{card.cost} <span aria-hidden="true">ϟ</span></span>
      <span className="card-illustration" aria-hidden="true">
        {art && <img src={art} alt="" draggable={false} />}
      </span>
      <strong>{card.name}</strong>
      <span className="card-effect">{card.description}</span>
    </>
  )
}

export function CombatArena({ stage, heroArt, enemyArt, startImmediately, onVictory, onContinue, onMenu }: {
  stage: { id: string; name: string; opponent: string; arenaScene: string }
  heroArt?: string
  enemyArt?: string
  startImmediately: boolean
  onVictory: () => void
  onContinue: () => void
  onMenu: () => void
}) {
  const { battle, feedback, resolving, discoveringLid, resetCombat, playCard, endPlayerTurn, takeLid } = useCombatSequence(onVictory, startImmediately)
  const { arena, drag, onPointerDown, onPointerMove, finishPointer, onClick } = useCardDrag(playCard)
  const active = battle?.outcome === 'active'
  const hand = battle?.player.hand ?? []
  const stamina = battle?.player.stamina ?? TURN_STAMINA
  const draggedCard = hand.find((card) => card.id === drag?.card)
  const announcement = feedback?.kind === 'enemy-turn'
  const impact = feedback && feedback.kind !== 'enemy-turn' ? feedback : null
  const impactAmount = impact && CARDS[impact.kind].effect === 'block'
    ? `+${impact.amount} BLOCK`
    : impact?.amount ? `${impact.amount} DAMAGE` : 'BLOCKED'

  return (
    <main className="game-shell">
      <header className="game-header">
        <h1 data-screen-title tabIndex={-1}>Stage {stage.id} <span>{stage.name}</span></h1>
        <button className="action action--secondary" onClick={onMenu}>Main Menu</button>
      </header>

      <section className="board" aria-label="Combat board"
        style={{ '--health-transition': `${COMBAT_TIMING.healthTransition}ms` } as CSSProperties}>
        <div className={`combat-scene scene--${stage.arenaScene}`}>
          <div className="scoreboard">
            <FighterStatus name="Player" hp={battle?.player.hp ?? PLAYER_MAX_HP} maxHp={PLAYER_MAX_HP}
              deckSize={battle?.player.deck.length ?? PLAYER_START_DECK_SIZE} block={battle?.player.block ?? 0} side="player" />
            <span className="versus" aria-hidden="true">VS</span>
            <FighterStatus name={stage.opponent} hp={battle?.enemy.hp ?? ENEMY_MAX_HP} maxHp={ENEMY_MAX_HP}
              deckSize={battle?.enemy.deck.length ?? ENEMY_DECK_SIZE} block={battle?.enemy.block ?? 0} side="enemy" />
          </div>

          <div ref={arena} className={`arena${drag?.overArena ? ' arena--drop-target' : ''}`}>
            {heroArt && <img className="arena-character arena-hero" src={heroArt} alt="" draggable={false} />}
            {enemyArt && (
              <img className={`arena-character arena-enemy${battle?.outcome === 'victory' && !resolving ? ' arena-enemy--defeated' : ''}`}
                src={enemyArt} alt="" draggable={false} />
            )}
            <div className={`arena-content${resolving ? ' arena-content--resolving' : ''}`}>
              {battle && (active || resolving) ? (
                <>
                  <p className="arena-label">Round {battle.round}</p>
                  <h2>Your turn</h2>
                  <div className="enemy-hand" aria-hidden="true">
                    {battle.enemy.hand.map((card) => <span key={card.id} />)}
                  </div>
                  <p className="enemy-count">Enemy hand {battle.enemy.hand.length} · Plays up to {ENEMY_CARD_LIMIT} cards</p>
                </>
              ) : (
                <>
                  {battle && <h2>{battle.outcome === 'victory' ? 'Victory' : 'Defeat'}</h2>}
                  {battle?.outcome === 'victory' && <button className="action action--primary" onClick={onContinue}>Continue <span aria-hidden="true">→</span></button>}
                  <button className={`action action--${battle?.outcome === 'victory' ? 'secondary' : 'primary'}`} onClick={resetCombat}>
                    {battle ? 'Restart Combat' : 'Start Combat'} <span aria-hidden="true">↗</span>
                  </button>
                </>
              )}
            </div>
            {discoveringLid && (
              <section className="card-discovery" aria-labelledby="lid-discovery-title">
                <img src={trashCanLidArt} alt="" />
                <div>
                  <p className="arena-label">New card found</p>
                  <h2 id="lid-discovery-title">{CARDS.lid.name}</h2>
                  <p>The {stage.opponent.toLowerCase()} stumbles into a trash can. Its dented lid rolls to your feet, handle up.</p>
                  <p className="card-discovery-effect">{CARDS.lid.cost} stamina · {CARDS.lid.description}</p>
                  <button className="action action--primary" onClick={takeLid} autoFocus>Take Lid</button>
                </div>
              </section>
            )}
            {feedback && (
              <div className={`combat-feedback${impact ? ` combat-feedback--${impact.side} combat-feedback--${impact.kind}` : ''}`}
                style={{ '--feedback-duration': `${feedback.duration}ms` } as CSSProperties}
                aria-hidden="true">
                {impact && <span className="impact-pop" />}
                <strong className="action-callout">{announcement ? 'ENEMY TURN' : impact && CARDS[impact.kind].name}</strong>
                {impact && <span className="damage-callout">{impactAmount}</span>}
              </div>
            )}
          </div>
        </div>

        <section className="hand-area" aria-label="Player controls">
          <div className="hand-header">
            <h2>Your hand <span>{hand.length} / {PLAYER_HAND_SIZE}</span></h2>
            <div className="stamina" aria-label={`${stamina} of ${TURN_STAMINA} stamina available`}>
              <span aria-hidden="true">ϟ</span> Stamina <strong>{stamina} / {TURN_STAMINA}</strong>
            </div>
          </div>

          <div className="draw-pile">
            <div className="draw-pile-stack">
              <output className="draw-pile-count" aria-label="Cards remaining in draw pile">{battle?.player.drawPileCount ?? PLAYER_START_DECK_SIZE}</output>
            </div>
            <span>Draw pile</span>
          </div>

          <div className="hand">
            {hand.map((card, index) => {
              const offset = index - (hand.length - 1) / 2
              const definition = CARDS[card.kind]
              return (
                <button className={`card card--${card.kind}${drag?.card === card.id ? ' card--drag-source' : ''}`} key={card.id}
                  style={{ '--card-angle': `${offset * 7}deg`, '--card-offset': `${offset ** 2 * 4}px` } as CSSProperties}
                  onPointerDown={(event) => onPointerDown(event, card.id)} onPointerMove={onPointerMove}
                  onPointerUp={finishPointer} onPointerCancel={finishPointer} onLostPointerCapture={finishPointer}
                  onClick={(event) => onClick(event, card.id)} disabled={!active || resolving || stamina < definition.cost}
                  aria-label={`Play ${definition.name}, ${definition.description}, costs ${definition.cost} stamina`}>
                  <CardFace kind={card.kind} />
                </button>
              )
            })}
          </div>

          <div className="turn-controls">
            <p role="status">{announcement ? 'Enemy turn.' : battle?.message ?? `Draw ${PLAYER_HAND_SIZE} cards and refill to ${TURN_STAMINA} stamina each round. Block absorbs incoming damage.`}</p>
            <button className="action action--secondary" disabled={!active || resolving || !!drag} onClick={endPlayerTurn}>
              End Turn <span aria-hidden="true">→</span>
            </button>
          </div>
        </section>
      </section>
      {drag && draggedCard && <div className={`card card--${draggedCard.kind} card--ghost`} style={drag.style} aria-hidden="true"><CardFace kind={draggedCard.kind} /></div>}
    </main>
  )
}
