# UNSPORTSMANLIKE CONDUCT — CODEX HANDOFF
## First Playable Demo: Stagnant Island 1-1 to 1-5
**Companion:** `GAME_DESIGN.md` (creative source of truth)  
**Environment:** Existing local React + TypeScript + Vite repo; do not create a new repo unless requested.  
**Operating mode:** Incremental, testable changes; stop at milestone boundaries for human playtesting.

## Your role
Act as a careful senior game developer. Extend the **existing working prototype**, not a greenfield application. Inspect source, tests, package scripts, and existing state management before making changes. Do not assume any particular file layout or library. Preserve functioning combat while implementing a coherent first playable demo.

## Non-negotiable design constraints
- Card-driven arcade-brawler feel; short, legible combat feedback.
- First demo covers only stages **1-1 to 1-5** in Stagnant Island.
- Stage 1-1 is a scripted **single-panhandler** tutorial encounter. The cable-theft exchange leads into the existing combat turn order. Aim for ~6 player turns of useful learning without artificial invulnerability.
- Winning 1-1 grants **one Hit & Run card** as a guaranteed first-clear reward.
- Stage 1-5 boss is the manager of **Balls Deep Sports**. Victory plays a short storyboard scene and unlocks HQ.
- Overworld uses predefined connected paths with animated token movement, **not free movement**.
- After stage victory, return to the map with **Continue** visible; completed stages marked, only next immediate stage revealed through fog of war.
- Stage configuration must allow scripted single fights and variable/hybrid wave designs later. Don't build procedural generation now.
- Local save/resume. No backend, cloud, agent network, multiplayer, or external dependencies for gameplay.
- Treat undecided GDD parameters as configurable placeholders and flag them; don't silently canonize them.

## First action: repository assessment (no implementation yet)
1. Inspect `package.json`, source layout, combat logic, card data, CSS, tests, and current save state (if any).
2. Summarize which mechanics already exist and which are missing relative to `GAME_DESIGN.md`.
3. Identify risks to existing gameplay and propose a minimal component/state architecture.
4. Report any ambiguities requiring user choice, especially **opening deck** and **Hit & Run dodge math**.
5. Present a concise phase plan, then begin only the first approved milestone. Do not rewrite existing working code to match an imagined architecture.

## Suggested architecture (adapt to repo)
- **Game flow:** `mainMenu → introStoryboard → combat → victory/reward → overworld → stageEntry → ... → bossStoryboard → hqUnlocked`.
- **Persistent progress:** schema-versioned save object (localStorage initially), with completed stages, cards owned, visible/unlocked stages, current stage/token position, HQ flag, and story flags.
- **Stage definitions:** data-driven stage id, scene/background key, encounter mode, wave configuration, boss/anchor flag, first-clear rewards, completion unlocks, narrative triggers.
- **Combat engine:** retain existing calculation layer; isolate attack resolution from presentation timing. Use testable seeded RNG where feasible.
- **Storyboards:** reusable panel component: background, optional portrait, text, next/skip, keyboard/touch support.
- **Map:** graph of stage nodes and edges; deterministic path traversal; locked/hidden/available/completed states.
- **Rewards:** explicit reward descriptors (`guaranteed`, `choice`, `random`, `keyItem`) but implement only the types needed now.

## Milestone A — Flow skeleton (first implementation milestone)
**Deliver:** `New Game → placeholder storyboard → existing combat for 1-1 → victory → map with 1-1 completed and 1-2 available`.
- SNES-inspired main menu with New Game and Continue (Continue disabled when no save).
- Short, skippable opening story using text and static placeholder backgrounds.
- Route directly into scripted 1-1; preserve existing card play, block, action pop, restart.
- Basic local progress save and reload; victory sets stage complete.
- Pixel-inspired map with five nodes, only the current/next node visible; later nodes fogged.
- Clicking Continue on victory returns to map; token shows at 1-1 and can animate along path to 1-2.

**Acceptance:** A fresh browser session can complete the flow without losing progress on reload. No regressions to existing combat.

## Milestone B — Tutorial and card reward
- Replace opening generic Strike presentation with Bat Swing where appropriate, **after confirming initial deck composition**.
- Refine the panhandler encounter's tutorial messages.
- Tune fight toward approximately six player turns; avoid forced immunity. Report observed turn counts in tests/manual runs.
- Grant Hit & Run exactly once on first clear; show reward reveal and collection update.
- Implement Hit & Run with configurable proposed 2 damage and a dodge buff covering next three incoming attacks **after confirming dodge percentage and stamina cost**.
- Introduce simple, explicit hit/miss and dodge outcome handling; only include parry if separately approved.

**Acceptance:** Reward cannot be farmed by replaying 1-1; attack results are correctly messaged; a reload preserves owned card.

## Milestone C — Five-stage progression
- Data-driven stages 1-1 through 1-5; stage select, entry, completion, fog reveal and return to map.
- Distinct placeholder backgrounds and encounter content for stages 1-2 through 1-4; no unnecessary narrative elaboration.
- Support a stage with one encounter and a stage with sequential waves. For future flexibility, represent optional min/max and weights in data, but do not implement a generic encounter generator unless required for these stages.
- Make stage transitions reliable: HP state, win/loss, retry, reward grants, and map progress.

**Acceptance:** Player can finish 1-1 through 1-4 in order, revisit completed stages without duplicate first-clear rewards, and see only the next unrevealed stage become visible.

## Milestone D — Balls Deep Sports finale
- Stage 1-5 store background and manager boss (temporary art/abilities acceptable).
- On first victory, short storyboard: protagonist claims the store as headquarters.
- Mark neighborhood reclaimed, unlock HQ map icon, save flag, and show minimal HQ landing screen or clearly labeled placeholder.
- End demo with a satisfying completion state; no functioning crafting/recovery system required.

**Acceptance:** Boss victory triggers the HQ unlock once, persists across reload, and does not erase completed stages.

## Quality bar and tests
- Keep deterministic combat calculations testable. Test hit/miss/dodge once introduced, damage applied once, block consumption, restart during animation, and the enemy's scripted attacks.
- Test stage visibility, edge traversal, saved progress, first-clear rewards, repeat runs, boss/HQ unlock, and New Game reset.
- Check mouse and touch interaction for cards and map nodes; keyboard alternatives for key flows.
- Avoid stale animation callbacks after route changes/restart.
- `npm run build` and available tests must pass at each milestone; document actual commands/results.
- No major new framework, backend, game engine, or agent architecture without explicit approval.

## Decisions to request before relevant implementation
**Must ask before Milestone B:** initial deck composition; Hit & Run stamina cost/dodge bonus/stacking; hit chance baseline and whether parry is deferred.
**Can use temporary defaults in Milestone A:** storyboard prose, placeholder pixel backgrounds, stage map layout, menu typography.
**Must ask before Milestone C/D:** stage 1-2 to 1-4 encounter specifics if needed; boss identity/behavior and HQ story tone. Suggest small options rather than a giant design questionnaire.

## Working protocol
1. Complete one milestone at a time; provide changed files and a short summary.
2. Explain any assumption that affects game rules or story canon.
3. Provide clear manual playtest steps and report test/build results.
4. Wait for feedback before advancing to the next milestone.
5. Put speculative future features in a backlog, not into code.

## Future backlog — DO NOT BUILD NOW
Full five-borough map; multi-enemy targeting; positional ambushes; sports combos and hidden finishers; crafting/fusing; leveling and trinkets; rare random loot and choose-one-of-three rewards; hardcore rest rules; optional tower/endless climb; leaderboards; procedural stages; dynamic territory events.
