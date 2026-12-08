# UNSPORTSMANLIKE CONDUCT
## Game Design Document — First Playable Demo
**Version:** 0.1 planning baseline  
**Status:** Working design; decisions and placeholders explicitly identified  
**Genre:** Comedic, turn-based card-driven arcade brawler with persistent RPG progression  
**Target:** Local desktop browser first; touch-friendly interactions where practical

## 1. One-sentence pitch
A washed-up former high-school athlete fights his way through a broken, absurd New York-inspired city using sporting goods, collectible combat cards, and increasingly ridiculous combinations.

## 2. Design pillars
1. **Arcade brawler feel through cards.** Snappy action announcements, satisfying hit feedback, chains and absurd future combos—not slow arithmetic.
2. **Discoverable nonsense.** Sports gear has intuitive baseline uses but may create surprising synergies, rare finishers, and bizarre builds.
3. **Reclaim a city.** Progress through distinct urban boroughs, neighborhoods and stages; completed campaign territory stays reclaimed.
4. **Persistent character and loot.** Build a collection, revisit selected encounters, and eventually experiment with equipment and crafting.
5. **Build small, prove fun.** Preserve the existing working combat loop; add one complete playable experience before adding systems.

**Tone:** Irreverent adult comedy with a real sense of stakes. Visual inspiration: SNES-era beat-'em-ups and top-down overworlds; narrative absurdity inspired by Dungeon Crawler Carl. Original setting and characters, not direct adaptations.

## 3. Demo boundary and success
**Playable scope:** One starting neighborhood in Stagnant Island, five stages (1-1 through 1-5), culminating in the boss of **Balls Deep Sports** and a short story scene claiming the store as the player's HQ.

**Demo success means:** A new player can start a game, understand the premise, complete a tutorial fight, earn a new card, navigate a pixel-style stage map, finish five distinct stages, defeat a boss, and see a persistent HQ unlock. No external services required.

**Not required:** Functional crafting, a second neighborhood, other playable boroughs, procedural dungeons, multiplayer/leaderboards, full loot economy, animated characters, elaborate combo system, open-world movement.

## 4. World and map hierarchy
**City → Borough → Neighborhood → Stage**

- **City:** New New York (placeholder parody name).
- **Five boroughs:** all visible in the eventual city map; only Stagnant Island playable in this demo. Other borough names and themes are placeholders.
- **Stagnant Island:** long-term plan of 20 stages grouped into four five-stage neighborhoods, traversing north to a bridge to the next borough. Only stages 1-1 to 1-5 are implemented now.
- **Neighborhood 1:** starts near the protagonist's home and ends at Balls Deep Sports.
- **Stages:** individual combat arenas; a stage may contain one scripted fight or several waves. The environment stays consistent within the stage.
- **Visual progression:** farther stages depict deeper parts of an already-deteriorated city; no real-time world destruction.
- **Reclamation:** cleared campaign neighborhoods remain safe/reclaimed, with possible optional dynamic exceptions in future.

### Overworld interaction
Top-down, 16-bit-inspired pixel map with **predefined connected paths**, not free-roaming Pokémon-style movement. Tap/click an unlocked stage or path destination; the avatar token walks along available connections. Completed stages are marked; only the next immediate locked/progressible stage is revealed, while later stages are hidden under fog of war. Optional locked gates and alternate routes are future extensions, not required for the first demo.

After victory, return to the borough/neighborhood map, showing a clear **Continue** option. Stage 1-1 begins directly after the opening story; subsequent stage entry happens from the map.

## 5. Opening narrative — storyboard format
The opening uses four skippable, static pixel-art panels with narration boxes, speech bubbles, and comic sound effects. The nameless protagonist thinks someone is stealing his cable. The player sees what's really happening when the skyline comes into view in the fourth panel.

1. **The Glory Days.** A washed-up former athlete drinks beer and watches old baseball beneath his high-school trophies.
2. **The Important Things.** He goes to the refrigerator for another beer and finds only two left.
3. **Technical Difficulties.** The CRT switches to static. He blames someone in the alley for cutting his cable. The open curtains show a faint flash on the horizon.
4. **A Minor Inconvenience.** Use the same living-room camera and scale as panel one. He grabs his old bat and heads for the door, oblivious to the mushroom cloud, helicopters, and fires visible through the window. The explosion stays unexplained.

In the alley, he accuses a panhandler of stealing his cable. The panhandler asks for twenty bucks, which the protagonist takes as confirmation. Their exchange leads into the existing Stage 1-1 fight. The exact dialogue lives in `src/openingStory.ts`.

Use placeholder artwork and original prose; avoid dependence on licensed imagery or broadcast footage.

## 6. Stage plan — first neighborhood
| Stage | Experience | Encounter pattern | Required milestone |
|---|---|---|---|
| **1-1 — The Panhandler** | Home-to-alley opening | Scripted single enemy after a cable-theft accusation | Learn basic combat; guaranteed first-clear **Hit & Run** card |
| **1-2 — The Alley** | Familiar streets becoming more threatening | The Landlord is the stage boss | Introduce stage navigation and a second encounter pattern |
| **1-3 — TBD** | Neighborhood escalation | Stage-specific fixed or variable waves | Provide distinct combat pacing |
| **1-4 — TBD** | Approach to sporting goods store | Stage-specific fixed or variable waves | Build toward boss |
| **1-5 — Balls Deep Sports** | Sporting goods store interior | Authored boss: store manager | Boss victory → story scene → claim store → HQ map unlock |

Wave counts, boss attacks, loot, and the remaining names and enemy personalities are open for stages 1-2 through 1-5. Use clearly labeled temporary content where needed.

### Stage 1-1 tutorial pacing
- One panhandler, no additional waves.
- Target **at least approximately six player turns** on first playthrough, so basic mechanics have room to land.
- Avoid arbitrary invulnerability or forced waiting. Balance HP, available actions and a lightweight first-time tutorial sequence; allow faster resolution on replay.
- The cable-theft exchange leads into the existing combat turn order.
- Defeat leads to a victory summary and **guaranteed first-clear Hit & Run**, then the overworld map with 1-1 marked complete and 1-2 revealed.

### Stage 1-2 boss — The Landlord

The Landlord is a greasy, self-important Stagnant Island slumlord with a receding hairline, shaved sides, a permanent scowl, and a wardrobe that suggests he still thinks he’s the coolest guy at a 1993 nightclub. The visual direction is a gritty, exaggerated 16-bit arcade villain with underground comic-book influences.

He’s equal parts used-car salesman, neighborhood bully, and deeply suspicious internet degenerate. He owns several deteriorating apartment buildings throughout Stagnant Island and treats his tenants like walking ATMs. He’s constantly threatening evictions, inventing fees, and referring to himself as a successful businessman.

Behind closed doors, he maintains an extremely questionable online presence. Nobody knows exactly what he’s doing, but the neighbors agree that whatever it is, they’d rather not find out.

He’s petty, creepy, and arrogant, turns cowardly when challenged, and gets explosively angry when things don’t go his way. His dialogue mixes aggressive threats with corporate jargon, unsolicited personal information, and wildly inappropriate remarks. He should come across as a sleazy, morally bankrupt neighborhood villain who is simultaneously disgusting, ridiculous, and strangely entertaining.

## 7. Combat: current baseline versus demo evolution
### Verified working prototype baseline (preserve unless deliberately revised)
- React + TypeScript + Vite, running locally.
- Player 20 HP, basic enemy 10 HP.
- Current 15-card deck: 10 Strike and 5 Block.
- Strike: 1 damage, 1 stamina.
- Block: reduce damage of the next incoming attack by 1.
- Five-card hand refreshed from the shuffled deck each round.
- Stamina allowance starts at 3, increases by 1 each round, caps at 10, and refills each round.
- Basic enemy plays up to two Strikes after the player's turn.
- Drag card into arena; action pop and message; victory/defeat/restart.

### Proposed demo evolution (not yet locked in exact values)
- Opening identity uses **Bat Swing** rather than generic Strike; user proposed **five starting Bat Swing cards**. Whether the initial deck also contains Block is **UNDECIDED**. Preserve the current deck until the new loadout is explicitly implemented and tested.
- **Hit & Run**: guaranteed first-clear reward after 1-1. Proposed 2 damage and an increased dodge chance for the next **three incoming attacks**. Stamina cost, dodge percentage, stacking, and duration details are **TBD**.
- Attacks can **hit or miss**. Defenders may **dodge or parry** in later combat evolution. Exact accuracy formulas, baseline rates, and parry mechanics are **TBD**. Start with clear outcomes and configurable values, not an elaborate stat system.
- Display distinct combat feedback for HIT, MISS, DODGE, BLOCK, and future PARRY. Damage applies only on successful, unavoided hits, subject to defense.
- Single-target fights remain sufficient for this demo; multi-enemy target selection is future-facing.
- Arcade-like card activation: drag onto arena, visual pop, action announcement, result, short recovery. Avoid slow, unskippable sequences.

## 8. Stage encounter flexibility
Each stage owns an encounter configuration rather than assuming all stages contain waves.
- **Scripted mode:** deterministic enemy roster, dialogue beats, boss events, and first-play tutorial behavior.
- **Variable mode (future-ready):** stage-defined minimum/maximum wave counts, weighted possible wave counts and enemy pools, with optional guaranteed final anchor enemy.
- **Hybrid:** variable ordinary waves with a scripted final encounter.

For this demo, only the stage patterns actually used need to run. Keep data representation flexible, but **do not build a general-purpose procedural generator** prematurely.

## 9. Rewards and persistence
Reward presentations must eventually support:
1. **Guaranteed reward** (e.g., first-clear Hit & Run).
2. **Choice reward** (choose one of three).
3. **Random drop** (chance-based loot from enemies or bosses).
4. **Static / key-item reward** (e.g., unlocking headquarters).

Demo only needs guaranteed first-clear card reward and a guaranteed HQ unlock. A completed stage should not duplicate first-clear rewards on replay. Save stage completion, card ownership, revealed map nodes, current position as needed, and HQ unlocked state locally. New Game resets progress after confirmation; resume/continue uses local save.

## 10. Balls Deep Sports and headquarters
**Stage 1-5:** defeat the sporting goods store manager, then play a brief storyboard scene where the protagonist decides to claim the store. The existing **Balls Deep Sports** signage remains part of the joke. Show an HQ icon/unlocked location on the map and a simple HQ landing screen or placeholder acknowledgment.

**Future HQ vision:** rest/recovery, loadout changes, crafting/fusing cards and gear (both upgrades and surprising new abilities), visual upgrades. These features are **not part of the first demo's functional requirements**.

## 11. Future vision — explicitly out of demo scope
- Five playable boroughs, themed neighborhoods, 20 stages in Stagnant Island and onward progression via bridge.
- Multi-enemy encounters, drag cards onto specific targets, occasional rear/side ambushes and positional bonuses.
- Sports-themed loadouts, combo momentum, hidden cross-sport synergies and elaborate finishers (e.g., bowling-pin sequence → 300-game payoff).
- Persistent leveling (possible level 1–20), unrestricted trinket slots, rare boss drops, equipment and crafting.
- Optional challenge landmarks, including a finite Manhattan skyscraper that unlocks endless climb and potential leaderboards after conquest.
- Optional hardcore/no-rest modes, replayable rare loot, dynamic events in reclaimed territory.

## 12. UX and presentation principles
- Readable at desktop sizes; touch-friendly controls as a design consideration.
- Retro SNES-style menu, pixel-art backgrounds and stage map; static panels are acceptable for story.
- Clear status: stage completed, next stage revealed, card gained, HQ unlocked.
- Fog of war must not hide the immediate next objective.
- Keep keyboard/click alternatives to drag-and-drop; respect reduced-motion preference.
- Favor reusable placeholders over creating large art pipelines for the first demo.

## 13. Open decisions (do not silently resolve)
1. Opening deck: five Bat Swings only vs Bat Swing + Block; how this relates to the existing 15-card prototype.
2. Six-turn tutorial pacing: target encounter stats and tutorial cues.
3. Hit & Run stamina cost, accuracy, dodge bonus percentage, stacking and three-attack consumption rules.
4. Hit/miss and dodge math; whether parry ships in the first demo or is deferred.
5. Stage 1-2 through 1-4 encounter themes and exact wave ranges.
6. Store manager boss behavior and stage 1-5 victory scene dialogue.
7. Whether HQ landing screen is navigable immediately or simply a victory/unlock screen.
8. Whether a full city overview is in this demo or a Stagnant Island map with other boroughs as noninteractive silhouettes.

## 14. Scope guardrail
Before adding a feature, ask: **Does this make combat more fun, experimentation more rewarding, or the world more entertaining?** If not, defer. Avoid converting high-level ideas into fully specified systems until playtesting demonstrates the need.
