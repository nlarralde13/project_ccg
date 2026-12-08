import assert from 'node:assert/strict'
import test from 'node:test'
import { loadProgress, newProgress, saveProgress, visibleStages } from '../src/campaignProgress.ts'

test('clearing a stage reveals the next map node and keeps later stages fogged', () => {
  const progress = newProgress()
  assert.deepEqual(visibleStages(progress).map(({ id }) => id), ['1-1'])
  const cleared = { ...progress, completedStages: ['1-1'] }
  assert.deepEqual(visibleStages(cleared).map(({ id }) => id), ['1-1', '1-2'])
})

test('progress reloads at the last reached stage and rejects an unrevealed position', (context) => {
  const values = new Map()
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  } })
  context.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original)
    else delete globalThis.localStorage
  })
  const progress = { ...newProgress(), introSeen: true, completedStages: ['1-1'], position: '1-2' }
  assert.equal(saveProgress(progress), true)
  assert.deepEqual(loadProgress(), progress)
  assert.equal(saveProgress({ ...progress, position: '1-5' }), true)
  assert.equal(loadProgress(), null)
})
