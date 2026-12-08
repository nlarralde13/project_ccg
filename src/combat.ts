export const PLAYER_START_DECK_SIZE = 5
const PANHANDLER_SWING_COUNT = 4
export const ENEMY_DECK_SIZE = PANHANDLER_SWING_COUNT + 1
export const PLAYER_HAND_SIZE = 3
const ENEMY_HAND_SIZE = 5
const WIND_UP_ROUND = 3
const LID_DISCOVERY_HP = 5
export const TURN_STAMINA = 3
export const PLAYER_MAX_HP = 20
export const ENEMY_MAX_HP = 10
export const ENEMY_CARD_LIMIT = 2

export const CARDS = {
  strike: { name: 'Swing Batta!', cost: 1, effect: 'damage', amount: 1, description: '1 damage' },
  block: { name: 'Back Stop', cost: 1, effect: 'block', amount: 1, description: '+1 Block' },
  lid: { name: 'Rusty Trash Can Lid', cost: 2, effect: 'block', amount: 2, description: '+2 Block' },
  swing: { name: 'Swing', cost: 1, effect: 'damage', amount: 1, description: '1 damage' },
  windUp: { name: 'Wind Up', cost: 2, effect: 'damage', amount: 2, maxDamage: 4, description: '2–4 damage' },
} as const

export type CardKind = keyof typeof CARDS
export type Card = { id: number; kind: CardKind }
export type Side = 'player' | 'enemy'

const playerDeck: Card[] = Array.from({ length: PLAYER_START_DECK_SIZE }, (_, index) => ({
  id: index + 1,
  kind: 'strike',
}))
const panhandlerDeck: Card[] = Array.from({ length: ENEMY_DECK_SIZE }, (_, index) => ({
  id: index + 1,
  kind: index < PANHANDLER_SWING_COUNT ? 'swing' : 'windUp',
}))
const lid: Card = { id: PLAYER_START_DECK_SIZE + 1, kind: 'lid' }

type Fighter = {
  hp: number
  block: number
  stamina: number
  hand: Card[]
  deck: readonly Card[]
  drawPileCount: number
}

export type Battle = {
  round: number
  player: Fighter
  enemy: Fighter
  outcome: 'active' | 'victory' | 'defeat'
  message: string
}

function drawHand(deck: readonly Card[], size: number): Pick<Fighter, 'hand' | 'drawPileCount'> {
  const shuffled = [...deck]

  for (let index = shuffled.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    const card = shuffled[index]
    shuffled[index] = shuffled[swapIndex]
    shuffled[swapIndex] = card
  }

  const hand = shuffled.slice(0, size)
  return { hand, drawPileCount: shuffled.length - hand.length }
}

type RoundFighter = Pick<Fighter, 'hp' | 'block' | 'deck'>

function beginRound(round: number, player: RoundFighter, enemy: RoundFighter, message: string): Battle {

  return {
    round,
    player: { ...player, stamina: TURN_STAMINA, ...drawHand(player.deck, PLAYER_HAND_SIZE) },
    enemy: { ...enemy, stamina: TURN_STAMINA, ...drawHand(enemy.deck, ENEMY_HAND_SIZE) },
    outcome: 'active',
    message,
  }
}

export function startCombat(): Battle {
  return beginRound(1, { hp: PLAYER_MAX_HP, block: 0, deck: playerDeck },
    { hp: ENEMY_MAX_HP, block: 0, deck: panhandlerDeck }, 'Drag a card into the arena or select it to play.')
}

export function canDiscoverLid(battle: Battle): boolean {
  return battle.outcome === 'active' && battle.enemy.hp <= LID_DISCOVERY_HP && !battle.player.deck.includes(lid)
}

export function acquireLid(battle: Battle): Battle {
  if (!canDiscoverLid(battle)) return battle
  const { player } = battle
  return {
    ...battle,
    player: { ...player, deck: [...player.deck, lid], hand: [...player.hand, lid] },
    message: `Added ${CARDS.lid.name} to your hand and deck.`,
  }
}

export function spendCard(battle: Battle, side: Side, card: Card): Battle {
  const fighter = battle[side]
  const cost = CARDS[card.kind].cost
  if (battle.outcome !== 'active' || fighter.stamina < cost || !fighter.hand.includes(card)) {
    return battle
  }

  return {
    ...battle,
    [side]: {
      ...fighter,
      stamina: fighter.stamina - cost,
      hand: fighter.hand.filter((heldCard) => heldCard !== card),
    },
  }
}

export function resolveCard(battle: Battle, side: Side, kind: CardKind): { battle: Battle; amount: number } {
  const card = CARDS[kind]
  const amount = 'maxDamage' in card
    ? card.amount + Math.floor(Math.random() * (card.maxDamage - card.amount + 1))
    : card.amount
  const actor = side === 'player' ? 'You' : 'The enemy'
  if (card.effect === 'block') {
    const fighter = battle[side]
    return {
      battle: {
        ...battle,
        [side]: { ...fighter, block: fighter.block + amount },
        message: `${actor} gained ${amount} Block.`,
      },
      amount,
    }
  }

  const target = side === 'player' ? 'enemy' : 'player'
  const defender = battle[target]
  const absorbed = Math.min(defender.block, amount)
  const damage = Math.min(defender.hp, amount - absorbed)
  const hp = defender.hp - damage
  const knockout = side === 'player' ? 'victory' : 'defeat'
  const defenderLabel = target === 'player' ? 'Your' : 'Enemy'
  const blockedMessage = absorbed ? `${defenderLabel} Block absorbed ${absorbed} damage. ` : ''
  const message = damage === 0 ? blockedMessage.trimEnd()
    : `${blockedMessage}${actor} dealt ${damage} damage. ${defenderLabel} health is ${hp}.`

  return {
    battle: {
      ...battle,
      [target]: { ...defender, hp, block: defender.block - absorbed },
      outcome: hp === 0 ? knockout : 'active',
      message,
    },
    amount: damage,
  }
}

export function chooseEnemyCard(battle: Battle, cardsPlayed: number): Card | undefined {
  const { enemy } = battle
  if (battle.outcome !== 'active' || cardsPlayed >= ENEMY_CARD_LIMIT) return

  const playable = enemy.hand.filter((card) => CARDS[card.kind].cost <= enemy.stamina &&
    (card.kind !== 'windUp' || battle.round >= WIND_UP_ROUND))
  if (battle.round === WIND_UP_ROUND && cardsPlayed === 0) {
    return playable.find((card) => card.kind === 'windUp') ?? playable[0]
  }
  return playable[0]
}

export function finishEnemyTurn(battle: Battle, previous: Battle): Battle {
  if (battle.outcome !== 'active') return battle
  const damage = previous.player.hp - battle.player.hp
  const block = battle.enemy.block - previous.enemy.block
  const message = `The enemy dealt ${damage} damage.${block ? ` The enemy gained ${block} Block.` : ''}`
  return beginRound(battle.round + 1, battle.player, battle.enemy, message)
}
