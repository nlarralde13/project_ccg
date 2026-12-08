import assert from 'node:assert/strict'
import test from 'node:test'
import { acquireLid, canDiscoverLid, chooseEnemyCard, finishEnemyTurn, resolveCard, spendCard, startCombat } from '../src/combat.ts'

test('the player and Panhandler have distinct decks and hands', () => {
  const { player, enemy } = startCombat()
  assert.deepEqual(player.deck.map((card) => card.kind), Array(5).fill('strike'))
  assert.deepEqual(enemy.deck.map((card) => card.kind), ['swing', 'swing', 'swing', 'swing', 'windUp'])
  assert.equal(player.hand.length, 3)
  assert.equal(player.drawPileCount, 2)
  assert.equal(enemy.hand.length, 5)
})

test('the lid is acquired once at five HP and costs two stamina to grant two Block', () => {
  const start = startCombat()
  assert.equal(canDiscoverLid(start), false)
  const midway = { ...start, enemy: { ...start.enemy, hp: 5 } }
  const equipped = acquireLid(midway)
  const lid = equipped.player.hand.find((card) => card.kind === 'lid')
  assert.ok(lid)
  assert.equal(equipped.player.deck.length, 6)
  assert.equal(acquireLid(equipped), equipped)
  const action = spendCard(equipped, 'player', lid)
  assert.equal(action.player.stamina, 1)
  assert.equal(action.player.hand.includes(lid), false)
  const defended = resolveCard(action, 'player', 'lid').battle
  assert.equal(defended.player.block, 2)
  const next = finishEnemyTurn(defended, defended)
  assert.equal(next.player.block, 2)
  assert.equal(next.player.stamina, 3)
  assert.equal(next.player.hand.length, 3)
  assert.equal(next.player.deck.length, 6)
})

test('Wind Up is unavailable early and guaranteed as the Panhandler’s round-three opener', () => {
  const start = startCombat()
  const windUp = start.enemy.deck.find((card) => card.kind === 'windUp')
  const swings = start.enemy.deck.filter((card) => card.kind === 'swing')
  for (const round of [1, 2]) {
    const early = { ...start, round, enemy: { ...start.enemy, hand: [windUp, ...swings] } }
    const first = chooseEnemyCard(early, 0)
    assert.equal(first.kind, 'swing')
    assert.equal(chooseEnemyCard(spendCard(early, 'enemy', first), 1).kind, 'swing')
  }
  const third = { ...start, round: 3, enemy: { ...start.enemy, hand: [...swings, windUp] } }
  assert.equal(chooseEnemyCard(third, 0), windUp)
  const spent = spendCard(third, 'enemy', windUp)
  assert.equal(spent.enemy.stamina, 1)
  assert.equal(chooseEnemyCard(spent, 1).kind, 'swing')
})

test('Wind Up rolls two through four damage and Block absorbs only its own amount', (context) => {
  const battle = startCombat()
  const random = context.mock.method(Math, 'random', () => 0)
  for (const [roll, damage] of [[0, 2], [0.5, 3], [0.99, 4]]) {
    random.mock.mockImplementation(() => roll)
    assert.equal(resolveCard(battle, 'enemy', 'windUp').amount, damage)
  }
  const defended = { ...battle, player: { ...battle.player, block: 2 } }
  const result = resolveCard(defended, 'enemy', 'windUp')
  assert.equal(result.amount, 2)
  assert.equal(result.battle.player.hp, battle.player.hp - 2)
  assert.equal(result.battle.player.block, 0)
})
