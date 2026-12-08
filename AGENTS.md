# Unsportsmanlike Conduct

## How to work on this project

- Work as a local coding partner. Implement the task the owner assigns and leave adjacent features for future tasks. Treat planning conversations as design input and wait for a task before changing files.
- Follow the owner's latest decisions. Treat brainstorming, examples, and suggested defaults as provisional. Ask when a decision would substantially change the task or commit the project to a direction. Make small, reversible choices as needed and report the ones that affect the result.
- Inspect the project before choosing an implementation. Reuse existing code and conventions as they emerge. Keep changes small enough to review and playtest independently.
- Verify each completed task through the way a player or developer would use it. Run relevant checks when available and report what you verified, what remains unverified, and any assumptions that affect the outcome.
- Future work may run from an owner-approved backlog. When that workflow is established, each task should have a clear outcome and a way to verify it. For now, work on owner-assigned tasks one at a time.

## Version control

The GitHub remote is configured locally. Develop and verify changes locally, and push when requested by the owner.

## Current milestone

Build a small, generic card battle to test the card system and arena combat. Finish a playable fight before layering on more systems. Use playtest feedback to decide what to build next.

The first slice uses React, TypeScript, and Vite. Start it with `npm run dev` and check it with `npm run build`.

In stage 1-1, the player starts with 20 HP, five Swing Batta! cards, and draws three cards each round. Swing Batta! costs 1 stamina and deals 1 damage. When the 10-HP Panhandler reaches 5 HP, combat pauses for the player to pick up one Rusty Trash Can Lid. It enters the current hand and the deck for that fight, costs 2 stamina, and grants 2 Block. Both fighters refill to 3 stamina each round. The Panhandler draws all five cards from his own deck and plays up to two cards per turn. Four are Swing cards that cost 1 stamina and deal 1 damage. Wind Up costs 2 stamina and deals 2–4 damage. It first becomes playable on round 3, when the Panhandler opens his turn with it. Unspent Block carries forward. Verify that both outcomes are reachable and a restart resets the battle.

Campaign structure, card rewards, persistent progression, and equipment are outside this milestone.

## Game direction

- The player is a sports-gear vigilante battling for control of a fictional city inspired by New York City. The intended loop is to fight through boroughs and other districts and collect cards to improve the deck. The character's motivation and story are open for a later narrative pass.
- The deck is the main combat component. The longer-term vision includes a persistent character who gains levels, builds a card collection, and equips gear that grants bonuses.
- The intended tone is chaotic and absurd. Draw on *Slay the Spire* for card combat, *Dungeon Crawler Carl* for tone, and *Pokémon Red and Blue* for collecting and progressing through distinct areas. Build original characters, encounters, and assets.
- A skyscraper boardroom, the Twin Lawyers, and mutants in the sewers are examples of possible encounters. A Lawyer's Briefcase that grants extra hand capacity or draw is an example of how gear might affect combat. Its exact effect, slot, and drop behavior remain open.
