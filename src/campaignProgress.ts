export const STAGES = [
  { id: '1-1', name: 'The Panhandler', opponent: 'Panhandler', arenaScene: 'alley', x: 15, y: 72 },
  { id: '1-2', name: 'The Alley', x: 38, y: 48 },
  { id: '1-3', x: 55, y: 67 },
  { id: '1-4', x: 73, y: 40 },
  { id: '1-5', name: 'Balls Deep Sports', x: 87, y: 22 },
] as const

type Stage = (typeof STAGES)[number]
export type StageId = Stage['id']

const SAVE_KEY = 'unsportsmanlike-conduct.progress'

export const signedInAccount = typeof document === 'undefined' ? null
  : document.querySelector<HTMLMetaElement>('meta[name="game-account"]')?.content ?? null
const progressKey = signedInAccount ? `${SAVE_KEY}.${signedInAccount}` : SAVE_KEY

export type Progress = {
  version: 1
  introSeen: boolean
  completedStages: StageId[]
  position: StageId
}

export function newProgress(): Progress {
  return { version: 1, introSeen: false, completedStages: [], position: '1-1' }
}

export function visibleStages(progress: Progress): readonly Stage[] {
  const nextIndex = STAGES.findIndex((stage) => !progress.completedStages.includes(stage.id))
  return nextIndex === -1 ? STAGES : STAGES.slice(0, nextIndex + 1)
}

function isStageId(value: unknown): value is StageId {
  return STAGES.some((stage) => stage.id === value)
}

export function loadProgress(): Progress | null {
  try {
    const saved = localStorage.getItem(progressKey)
    if (!saved) return null

    const value: Partial<Progress> | null = JSON.parse(saved)
    if (value?.version !== 1 || typeof value.introSeen !== 'boolean' || !isStageId(value.position) ||
      !Array.isArray(value.completedStages) || !value.completedStages.every(isStageId)) return null

    const progress: Progress = { version: 1, introSeen: value.introSeen, completedStages: value.completedStages, position: value.position }
    return visibleStages(progress).some((stage) => stage.id === progress.position) ? progress : null
  } catch {
    return null
  }
}

export function saveProgress(progress: Progress): boolean {
  try {
    localStorage.setItem(progressKey, JSON.stringify(progress))
    return true
  } catch {
    return false
  }
}
