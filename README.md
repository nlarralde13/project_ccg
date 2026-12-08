# Unsportsmanlike Conduct

A local arcade card battler about a washed-up athlete fighting his way through a fictional New York-inspired city with sporting goods and whatever else he can pick up.

## Run the prototype

Use Node.js 22.12 or newer and npm.

```sh
npm ci
npm run dev
```

Open `http://127.0.0.1:5173` on the development PC. The local game opens directly to its menu. Choose **New Game**, read or skip the opening storyboard and alley dialogue, then start **Stage 1-1, The Panhandler**. Play cards by dragging them into the arena or by clicking, tapping, or using the keyboard. After a win, **Continue** opens the Stagnant Island map. You can replay 1-1 and walk to 1-2, whose encounter is a placeholder.

You start with five **Swing Batta!** cards and draw three cards with three stamina each turn. When the Panhandler reaches 5 HP, you can pick up a **Rusty Trash Can Lid** that costs two stamina and absorbs two damage. The Panhandler uses his own Swing cards and opens his round-three turn with **Wind Up**, which deals two to four damage. Campaign progress is stored in the browser.

In local development, choose **Edit bubbles** during the storyboard. Drag the current bubble or enter its X and Y percentages. Each line's draft is saved in that browser. To make a draft the default for playtest builds, copy its X and Y values into that line's `position` in `src/openingStory.ts`.

## Run staging with sign-in

The staging host runs the authenticated Node portal. To try the same setup on a separate LAN host, run:

```sh
npm run build
npm run account:add -- friendname
npm start
```

The account command prompts for a password. On the host PC, open `http://127.0.0.1:5173`. On another device on the same LAN, open the host's LAN address on port 5173. Signing in takes the player to the game menu. Each account has separate browser-local progress on that address.

Manage access in `accounts.local/users.txt`. Comment out a username with `#` to disable it, or uncomment it to restore access. Password hashes are stored separately in the same ignored directory. Sessions are stored in memory, so restarting the server signs testers out.

For an optional LAN hostname, set `GAME_PLAYTEST_HOST` in a local `playtest.local` file, point local DNS at the host PC, and run `caddy run --config Caddyfile --adapter caddyfile --envfile playtest.local`. This is an HTTP playtest setup for a trusted LAN.

## Build and project notes

`npm run build` type-checks the TypeScript and builds the game into `dist/`. The built game and login portal are served by the Node server in `server/`. Game code and pixel art are in `src/`. See [GAME_DESIGN.md](GAME_DESIGN.md) for the demo design and [CODEX_HANDOFF.md](CODEX_HANDOFF.md) for implementation milestones.

Run `npm run check` for the isolated QA build and automated tests. Run `npm run release:stage` to create a versioned, checksummed candidate for staging. See [STAGING.md](STAGING.md) for the playtest, activation, and rollback workflow.
