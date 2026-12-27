# Alpha QA — version 0.2.6

## v0.2.6 single-word QA

- PASS (source-level): JavaScript syntax checks, `node test-age.cjs`, and `node test-words.cjs` on v0.2.6.
- `node test-words.cjs`: checks every month's deck, unique words and IDs, age-pack exclusion, counts, and migration / custom validation source logic.
- [ ] Launch on a real device, play each mode and verify only one word per card, including custom and seasonal packs.
- [ ] Update an existing saved game; verify scores remain, an old paused round returns to category choice, and no old phrases appear.
- [ ] Attempt custom phrases and duplicate words; verify they are rejected.
- [ ] Verify automatic offline cache replacement and age gating on devices.


## v0.2.5 saved-session age check

Run `node test-age.cjs` for the source-level regression test (invalid ages, underage denial, adult and family resume, custom packs, saved session preservation, and DOM ID references). Also check in a real browser:

- [ ] Start an adult-enabled game, pause on a card, reload, then attempt to resume at age 17. No playable card or deck is shown. The saved adult session remains intact.
- [ ] Return home and resume at 18. The paused game and scores are restored.
- [ ] Start a family game and resume at 12, 17, and 18. The deck remains family-only, with no adult or custom categories.
- [ ] Underage groups cannot open the custom editor; adults can.
- [ ] Confirm the v0.2.5 offline cache replaces the previous version without losing saved game data.


## v0.2.1 automatic update QA

- [ ] Deploy v0.2.1, install on Chrome Android and Safari iOS, and confirm offline-first gameplay.
- [ ] Bump service worker cache to a test version and confirm new version is downloaded when game opens online.
- [ ] Confirm the game updates without requiring the user to visit a store.
- [ ] Confirm an active timed round is never forcibly reloaded during an update.
- [ ] Confirm the update activates between rounds and the saved session remains accessible.
- [ ] Confirm custom packs, game history, scores and settings persist after a version change.
- [ ] Confirm the app starts offline using the last fully cached version and retries next time it opens online.
- [ ] Confirm returning to the foreground and reconnecting to Wi-Fi rechecks availability.
- [ ] Confirm old v0.2.0 installations can receive v0.2.1 after reopening or refreshing once.
- [ ] Confirm no repeated reload loop occurs after the service worker takes control.

These tests require an actual deployment and physical-device/browser QA. Source checks alone cannot verify OS update timing.

## v0.2.0 verification

Static/source-level checks performed: JavaScript syntax compilation, 1,112 December family-friendly cards (1,100 core + 12 seasonal), 1,132 with optional humour, uniqueness of card IDs, and no missing static DOM IDs referenced in the game script.

### New-feature device tests still needed

- [ ] Difficulty Easy/Medium/Hard/Mixed selects eligible cards across all categories.
- [ ] Three-second countdown appears before the 60-second timer begins and does not consume round time.
- [ ] Pause and resume are accurate after countdown, including browser reload.
- [ ] Score +/− buttons adjust only the intended team, never below zero, and persist to the next round.
- [ ] Custom card categories can be saved and removed; duplicate category/prompt blocked.
- [ ] Newly added custom cards join future games and work offline across reloads.
- [ ] Game history records each finished game only once, shows scores in descending order and can be cleared.
- [ ] Service worker v0.2.0 caches `expansion.js` and updates correctly from v0.1.1.
- [ ] All card variation text is acceptable to the intended audiences and difficulty labels are sensible.

## Functional test matrix

- [ ] Game setup starts with Royal Blue and Sky Blue.
- [ ] Team names can be edited; support 2–6; removal stops at two teams.
- [ ] Manual first-team selection matches the team played; random selection works.
- [ ] Round durations 30/60/90/120 seconds work.
- [ ] Classic, referee-operated Heads Up and Reverse modes work.
- [ ] Every new team turn offers category and mode selection.
- [ ] Correct adds one point, Pass adds none, Undo reverses last mark.
- [ ] Pause stops timer, Resume restarts it, timer ends at zero.
- [ ] Unlimited scoring and score persistence across rounds.
- [ ] No card repeats within deck cycle; exhaustion reshuffles without resetting scores.
- [ ] Saved session resumes after browser reload, including paused in-progress round.
- [ ] Adult humour off by default and can be enabled.
- [ ] Seasonal pack availability matches calendar month.
- [ ] Weekly shuffle changes order at Monday rollover for newly started games.
- [ ] Works offline after online installation/caching.
- [ ] PWA install and launch work on Chrome Android and supported desktop browsers.
- [ ] No critical console errors; accessible keyboard control and readable mobile layout.

## Evidence log

No real-device QA has been performed or claimed as of initial source commit. Record device, browser, pass/fail, defect and retest result before release.

## Release gates

Beta = tested PWA, no blocking game-engine defects. Google Play = Android package, store listing/privacy review and all required Play testing satisfied.

