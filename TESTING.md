# Alpha QA — version 0.1.0

## Functional test matrix

- [ ] Game setup starts with Hideaway and Blue Waters.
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
