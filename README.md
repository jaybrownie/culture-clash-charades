# Act It Out! — Culture Clash

**Status: v0.2.6 development alpha.** A free, mobile-first charades PWA for game nights, coworkers and families.

## Play

Serve this site via HTTPS or localhost. For local testing, run `python -m http.server 8080` and visit `http://localhost:8080`. Opening `index.html` as a file supports basic gameplay, but service workers and installation require a supported secure origin.

To publish the web version, open **GitHub → Settings → Pages → Build and deployment → Deploy from a branch → main / (root) → Save**. The expected address is `https://jaybrownie.github.io/culture-clash-charades/` **only after GitHub Pages is enabled and successfully deployed**.

## Version 0.2.6 — Single-word decks
- 1172 distinct core words across 17 categories, plus 60 seasonal words and 20 optional adult-humour words. All cards are single words, including the expansion; no phrase variations. Difficulty is approximate.
- Custom cards require a single word; existing phrase cards remain in storage but are excluded from gameplay. Duplicated words are excluded when building the deck.
- Older saved games migrate to the new vocabulary while retaining teams, scores and settings; a paused old round returns to category selection. Previously played matching single words remain used within the current cycle. Age checks and offline updates remain in place.

## Version 0.2.5 — Age check on shared devices
- Saved games require the youngest player's age again before the deck or a paused round is shown. An under-18 group cannot resume a saved adult-enabled session; it can start a new family-only game. Denying access or cancelling the prompt does not erase the saved session. Family games remain restricted even when resumed by adults.
- The unreviewed custom-card editor also requires an adult group. Age remains self-reported: this is not identity verification and does not detect a different person taking over an already unlocked device.

## Version 0.2.4 — Age gate

- New games require the youngest player's self-reported age. Under-18 groups cannot enable adult humour or play unreviewed custom cards. Only the age band is saved. Older saved sessions without an age band must start a new game. This is a client-side restriction, not identity verification or a comprehensive age-rating system. Standard cards have not been individually age-rated. Device testing remains pending.

## Version 0.2.3 — Category simplification

- Renamed **Animals in Action** to **Animals** in the expansion pack, combining its playable prompts with the existing Animals category. Card content, scoring and game rules are unchanged. Newly started games see one Animals category.

## Version 0.2.1 — Automatic device updates

When a device opens the game over HTTPS, the browser registers a versioned service worker and checks for releases. The application checks for updates on launch, when the app comes online or is brought back into focus, and at least hourly while open. New application files are downloaded into a separate offline cache before activation. Once fully ready, the new service worker activates automatically **except during the gameplay screen**; a game in progress finishes first, and the update then installs before the next round. Game settings, scores, custom cards and game history are stored separately in localStorage and are not intentionally cleared.

Important limitations:
- Browsers control actual update checking, process lifetimes and cache policies. The app cannot guarantee silent updates while closed, offline or suspended. Opening the app online triggers its next opportunity to update.
- **Existing devices on earlier versions may need to close/reopen or refresh once to get the v0.2.1 update manager.** Future compatible releases use automatic update checks.
- On iOS, a PWA needs to be opened for these checks to run; no external push notifications are sent.
- Developers must bump the `CACHE` name in `sw.js` every time app-shell files change. Check update behavior on actual devices before claiming it works universally.
- Game content saved on the device remains local to that browser/device; automatic updates do not provide cloud synchronization.

## Version 0.2.0 — Approved feature upgrade

- **1,100 base-and-expanded core cards:** the original 200 cards plus 100 new base prompts and eight creative variations of each new prompt (900 added). These are unique text prompts, not 900 entirely unrelated scenarios. Weekly shuffle continues to reorder the packaged catalogue.
- **Difficulty options:** Easy, Medium, Hard and Mixed filters for each team's round. The 200 original cards are rated Easy; the 100 new base prompts are Easy; variations are rated Medium or Hard. Difficulty is approximate, not age-calibrated.
- **Custom card packs:** build up to 300 personal prompts with categories and difficulty labels. Cards are saved in local browser storage, only join newly started games, and are not synced to other devices.
- **3-second countdown:** short visual/audio preparation countdown before the timed round begins.
- **Manual score adjustment:** +/− buttons for each team on the between-round scoreboard.
- **Game history:** completed sessions, team results, correct answers and round counts saved locally (up to 50 sessions). History can be deleted independently.

### Notes

The application is still an **alpha**. New features have passed source-level and card-library checks, but browser/device gameplay has not yet been independently verified. Clearing browser storage removes custom packs and game history.

## Version 0.1.1 update

- Added a **visible Install the app** button on the home screen, instructions screen and site footer. On browsers supporting the PWA install prompt, it opens the browser's install dialogue; otherwise, it shows device-specific guidance.
- Added an in-app **How to play & rules** guide covering setup, all three game modes, turn order, scoring, fairness, card reuse and installation on Android, iPhone/iPad and desktop.
- Updated the service-worker cache version so existing installs receive new application assets when refreshed.

## Implemented

- Original, responsive visual design and logo.
- 2–6 editable teams (defaults: Royal Blue and Sky Blue).
- Random or manually selected starting team, 30/60/90/120-second rounds and unlimited scoring.
- Category selection before every round; Classic, Heads Up (referee-assisted) and Reverse modes.
- Correct, pass, undo, pause/resume, optional sounds, saved game progress.
- **1,172 core and expanded single words** plus **60 seasonal cards** and **20 optional mild adult-humour cards**.
- Monday-based weekly shuffle of the packaged card order and calendar-aware seasonal availability.
- No repeated cards within a deck cycle; reshuffle after cards are exhausted.
- Offline app shell via service worker and installable-web-app metadata.

## Known limitations

- The single-word catalogue is prepackaged. Weekly *reordering* does not create new content.
- No cloud accounts or synchronization; guest sessions use localStorage. The optional online account system is a later phase that requires infrastructure and privacy review.
- Heads Up uses manual referee buttons, not automatic tilt detection.
- PWA installation compatibility and offline behavior need real-device verification. A PNG icon is not bundled yet.
- The mild dating-humour pack is optional and disabled by default. Avoid exposing explicit age-restricted content without appropriate safeguards.
- There is no backend, telemetry, advertising, or user tracking.

## Roadmap

Broaden the vocabulary, add local player profiles, detailed analytics, accessibility testing, Android App Bundle packaging and optional online accounts after infrastructure approval.

## Privacy

This alpha does not transmit player data. Scores, names and session information are stored only in the browser's local storage; clearing site data removes them.

## Testing

See [TESTING.md](TESTING.md). Check script syntax with `node --check app.js && node --check cards.js && node --check sw.js`. Tests on real devices are pending.

