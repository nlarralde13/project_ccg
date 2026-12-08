import { useEffect, useRef, useState } from 'react'
import {
  acquireLid,
  CARDS,
  canDiscoverLid,
  chooseEnemyCard,
  finishEnemyTurn,
  resolveCard,
  spendCard,
  startCombat,
  type Battle,
  type CardKind,
  type Side,
} from './combat'

export const COMBAT_TIMING = {
  card: { windup: 120, impact: 780 },
  enemyStrike: { windup: 200, impact: 950 },
  enemyAnnouncement: 450,
  healthTransition: 260,
}

type Feedback = { kind: 'enemy-turn'; duration: number } | { kind: CardKind; side: Side; amount: number; duration: number }

export function useCombatSequence(onVictory: () => void, startImmediately: boolean) {
  const [battle, setBattle] = useState<Battle | null>(() => startImmediately ? startCombat() : null)
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [resolving, setResolving] = useState(false)
  const [discoveringLid, setDiscoveringLid] = useState(false)
  const locked = useRef(false)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  function schedule(callback: () => void, delay: number) {
    timer.current = window.setTimeout(callback, delay)
  }

  function setLocked(value: boolean) {
    locked.current = value
    setResolving(value)
  }

  function resetCombat() {
    window.clearTimeout(timer.current)
    setFeedback(null)
    setDiscoveringLid(false)
    setBattle(startCombat())
    setLocked(false)
  }

  function animateCard(committed: Battle, side: Side, kind: CardKind, onComplete: (result: Battle) => void) {
    const timing = side === 'enemy' && CARDS[kind].effect === 'damage' ? COMBAT_TIMING.enemyStrike : COMBAT_TIMING.card
    setFeedback(null)
    setBattle(committed)
    schedule(() => {
      const result = resolveCard(committed, side, kind)
      setBattle(result.battle)
      setFeedback({ kind, side, amount: result.amount, duration: timing.impact })
      if (result.battle.outcome === 'victory') onVictory()
      schedule(() => {
        setFeedback(null)
        onComplete(result.battle)
      }, timing.impact)
    }, timing.windup)
  }

  function playCard(id: number) {
    if (!battle || locked.current) return
    const card = battle.player.hand.find((heldCard) => heldCard.id === id)
    if (!card) return
    const committed = spendCard(battle, 'player', card)
    if (committed === battle) return

    setLocked(true)
    animateCard(committed, 'player', card.kind, (result) => {
      if (canDiscoverLid(result)) setDiscoveringLid(true)
      else setLocked(false)
    })
  }

  function takeLid() {
    if (!battle || !discoveringLid) return
    setBattle(acquireLid(battle))
    setDiscoveringLid(false)
    setLocked(false)
  }

  function endPlayerTurn() {
    if (battle?.outcome !== 'active' || locked.current) return
    const turnStart = battle
    setLocked(true)
    setFeedback({ kind: 'enemy-turn', duration: COMBAT_TIMING.enemyAnnouncement })

    function playEnemyCards(current: Battle, played: number) {
      const card = chooseEnemyCard(current, played)
      if (!card) {
        setFeedback(null)
        setBattle(finishEnemyTurn(current, turnStart))
        setLocked(false)
        return
      }

      const committed = spendCard(current, 'enemy', card)
      animateCard(committed, 'enemy', card.kind, (result) => playEnemyCards(result, played + 1))
    }

    schedule(() => playEnemyCards(turnStart, 0), COMBAT_TIMING.enemyAnnouncement)
  }

  return { battle, feedback, resolving, discoveringLid, resetCombat, playCard, endPlayerTurn, takeLid }
}
