import alley from './art/alley.png'
import gloryDays from './art/opening-glory-days.png'
import hero from './art/hero.png'
import importantThings from './art/opening-important-things.png'
import technicalDifficulties from './art/opening-technical-difficulties.png'
import minorInconvenience from './art/opening-minor-inconvenience.png'
import panhandler from './art/panhandler.png'

export type BubblePosition = { x: number; y: number }

type DialogueBeat =
  | { kind: 'narration'; text: string }
  | { kind: 'speech'; speaker: string; side: 'left' | 'right'; text: string; position: BubblePosition }

export type ComicPanel = {
  title: string
  art: string
  description: string
  effect?: string
  characters?: readonly { art: string; side: 'left' | 'right' }[]
  beats: readonly [DialogueBeat, ...DialogueBeat[]]
}

export const OPENING_STORY: readonly ComicPanel[] = [
  {
    title: 'The Glory Days', art: gloryDays,
    description: 'A middle-aged man drinks beer on a worn couch while an old baseball game plays on the CRT. Baseball trophies and a wooden bat hang on the apartment wall at sunset.',
    beats: [
      { kind: 'narration', text: 'Some men peak in high school. Others spend the next twenty-five years insisting they haven’t.' },
      { kind: 'speech', speaker: 'Hero', side: 'right', position: { x: 75, y: 31 }, text: 'Still would’ve gone pro if Coach hadn’t been such a dick.' },
    ],
  },
  {
    title: 'The Important Things', art: importantThings,
    description: 'The man stands at his open refrigerator and reaches for a beer. The apartment is cluttered, but his trophies are spotless.',
    beats: [{ kind: 'speech', speaker: 'Hero', side: 'right', position: { x: 61, y: 19 }, text: 'Ah, shit. Only two left.' }],
  },
  {
    title: 'Technical Difficulties', art: technicalDifficulties, effect: 'KZZZZT!',
    description: 'The CRT fills with static. The man glares at it from the couch while a faint flash shows on the horizon through the open curtains.',
    beats: [
      { kind: 'speech', speaker: 'Hero', side: 'right', position: { x: 73, y: 30 }, text: 'Are you fucking kidding me?' },
      { kind: 'speech', speaker: 'Hero', side: 'right', position: { x: 73, y: 30 }, text: 'That damn junkie cut my cable again?' },
    ],
  },
  {
    title: 'A Minor Inconvenience', art: minorInconvenience,
    description: 'The man grabs the bat and heads for the door. Through the window behind him, an enormous mushroom cloud rises over burning buildings and circling helicopters.',
    beats: [
      { kind: 'speech', speaker: 'Hero', side: 'right', position: { x: 89, y: 20 }, text: 'I’m not paying another goddamn installation fee.' },
      { kind: 'narration', text: 'And so began the heroic journey of a man who had absolutely no idea what was happening.' },
    ],
  },
]

export const ALLEY_DIALOGUE: readonly ComicPanel[] = [
  {
    title: 'The Panhandler', art: alley,
    characters: [{ art: hero, side: 'left' }, { art: panhandler, side: 'right' }],
    description: 'The Hero grips his bat on the left. A bewildered panhandler faces him on the right with one palm open and a paper cup in his other hand.',
    beats: [
      { kind: 'speech', speaker: 'Hero', side: 'left', position: { x: 13, y: 29 }, text: 'You! What’d you do to my cable?' },
      { kind: 'speech', speaker: 'Panhandler', side: 'right', position: { x: 78, y: 24 }, text: 'Hey Man, spare any change?' },
      { kind: 'speech', speaker: 'Hero', side: 'left', position: { x: 13, y: 29 }, text: 'Did you cut my cable?!' },
      { kind: 'speech', speaker: 'Panhandler', side: 'right', position: { x: 78, y: 24 }, text: 'I don’t even know what you’re talking about!' },
    ],
  },
]
