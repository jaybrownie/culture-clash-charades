# Act It Out! — Culture Clash

**Status: v0.1.1 development alpha.** A free, mobile-first charades PWA for game nights, coworkers and families.

## Play

Serve this site via HTTPS or localhost. For local testing, run `python -m http.server 8080` and visit `http://localhost:8080`. Opening `index.html` as a file supports basic gameplay, but service workers and installation require a supported secure origin.

To publish the web version, open **GitHub → Settings → Pages → Build and deployment → Deploy from a branch → main / (root) → Save**. The expected address is `https://jaybrownie.github.io/culture-clash-charades/` **only after GitHub Pages is enabled and successfully deployed**.

## Version 0.1.1 update

- Added a **visible Install the app** button on the home screen, instructions screen and site footer. On browsers supporting the PWA install prompt, it opens the browser's install dialogue; otherwise, it shows device-specific guidance.
- Added an in-app **How to play & rules** guide covering setup, all three game modes, turn order, scoring, fairness, card reuse and installation on Android, iPhone/iPad and desktop.
- Updated the service-worker cache version so existing installs receive new application assets when refreshed.

## Implemented

- Original, responsive visual design and logo.
- 2–6 editable teams (defaults: Hideaway and Blue Waters).
- Random or manually selected starting team, 30/60/90/120-second rounds and unlimited scoring.
- Category selection before every round; Classic, Heads Up (referee-assisted) and Reverse modes.
- Correct, pass, undo, pause/resume, optional sounds, saved game progress.
- **200 core cards** plus **60 seasonal cards** and **20 optional mild adult-humour cards**.
- Monday-based weekly shuffle of the packaged card order and calendar-aware seasonal availability.
- No repeated cards within a deck cycle; reshuffle after cards are exhausted.
- Offline app shell via service worker and installable-web-app metadata.

## Known limitations

- The **1,000+ card expansion is not yet implemented**. Cards are currently prepackaged, with weekly *reordering*, not automated new-card generation.
- No cloud accounts or synchronization; guest sessions use localStorage. The optional online account system is a later phase that requires infrastructure and privacy review.
- Heads Up uses manual referee buttons, not automatic tilt detection.
- PWA installation compatibility and offline behavior need real-device verification. A PNG icon is not bundled yet.
- The mild dating-humour pack is optional and disabled by default. Avoid exposing explicit age-restricted content without appropriate safeguards.
- There is no backend, telemetry, advertising, or user tracking.

## Roadmap

Expand to 1,000+ unique cards, custom card packs, local profiles, game analytics, accessibility testing, Android App Bundle packaging and optional online accounts after infrastructure approval.

## Privacy

This alpha does not transmit player data. Scores, names and session information are stored only in the browser's local storage; clearing site data removes them.

## Testing

See [TESTING.md](TESTING.md). Check script syntax with `node --check app.js && node --check cards.js && node --check sw.js`. Tests on real devices are pending.
