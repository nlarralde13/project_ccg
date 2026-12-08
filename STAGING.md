# Development and staging workflow

Develop on the local workstation with Vite, which opens directly to the game menu. The staging host serves the same game through the sign-in portal. Each staging candidate has an ID and a checksum. Keep the staging hostname and tester account directory in machine-local configuration.

## From local change to staging candidate

1. Make one playable change on a branch or local checkout. Use `npm run dev` for fast iteration.
2. Run `npm run check`. It type-checks, builds into `.qa/dist`, and runs combat, save, and sign-in checks. It uses a temporary account and a loopback server, so it leaves the running playtest build and tester accounts alone.
3. Play through the part of the game that changed. Capture browser, device, stage, expected result, and reproduction steps for any defect.
4. Run `npm run release:stage` to check and package the candidate. This requires Git and `tar`. The archive and SHA-256 file land in `releases/`. The ID includes the source commit and timestamp. A `-local` suffix identifies a build from a working tree with uncommitted changes. Use a clean commit for a candidate you want to reproduce.

## Activate and test a candidate on staging

1. Transfer the archive and its `.sha256` file to the staging host. Compare the archive's SHA-256 with the supplied value. Use `Get-FileHash -Algorithm SHA256` on Windows or `sha256sum -c` on Linux.
2. Extract into a fresh release directory. Read `release.json` to confirm the build ID. The archive contains the built game and the Node portal, and it runs with Node.js 22.12 or newer. Runtime dependencies are built into Node, so the staging host can start the release without installing npm packages.
3. Set `GAME_ACCOUNTS_DIR` to an absolute directory outside all release directories. Use the same staging-only directory for each release. If needed, set `GAME_PLAYTEST_HOST` to the staging hostname and `PORT` to the backend port. The default port is 5173. `GAME_BIND_HOST=127.0.0.1` binds the portal to loopback for use with a reverse proxy on the same host. The default binds on IPv4 for trusted LAN testing.
4. To create a tester, run `node server/add-account.mjs friendname` with the same `GAME_ACCOUNTS_DIR`. Launch `node server/start.mjs` from the candidate release using the host's service manager or existing process runner. Keep the previous release directory available. Switching releases clears in-memory sessions, and testers sign back in.
5. Open the staging URL from a tester device. Run the checks below and record the release ID and result. Keep the same staging URL and usernames across releases so browsers can find their existing saves.

### Playtest checklist

- Verify the sign-in screen, a rejected password, and a successful sign-in that reaches **New Game**.
- Start a fresh game and advance through the four storyboard panels. Check for a faint flash in panel three and the full reveal in panel four, with panel one's camera framing. Check speech-bubble readability on the artwork. Advance through the alley dialogue and finish 1-1. Check both skip controls, the lid pickup at 5 Panhandler HP, Wind Up on round 3, and defeat and restart.
- Check card click, drag, and touch play. Verify that resolving effects lock card input and the screen stays legible at a narrow width.
- After a win, verify that the map reveals the next stage. Reload and Continue with the same account to check progress. Sign in with a second account on the same browser to check save isolation.
- For each newly playable stage, verify entry, victory, defeat and retry, completion, and the next unlock. For 1-5, defeat the boss and verify that the HQ unlock survives a reload.

If QA rejects a build, return staging to the previous release and reuse the same account directory and URL. Confirm sign-in and load a saved game after the switch. Save-format changes need a migration and a rollback check before staging, since campaign progress lives in the browser.

## MVP delivery order

1. **Finish the opening checkpoint.** Playtest the current 1-1 deck, lid tutorial, and Wind Up. Decide the remaining first-clear reward and combat tuning before closing 1-1.
2. **Make 1-2 playable end to end.** Use stage-specific encounters for entry, defeat and retry, victory, save, and map reveal. Reuse that flow for later stages.
3. **Build 1-3 and 1-4.** Give each stage a distinct encounter and verify that replay and reload preserve progress.
4. **Finish 1-5.** Add the Balls Deep Sports manager fight, short victory scene, and persistent HQ unlock. A full 1-1 through 1-5 staging playthrough is the MVP acceptance run.
