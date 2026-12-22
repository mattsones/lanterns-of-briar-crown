# Liam’s Game

A storybook fantasy adventure about Hearthhollow, Lantern Road, Bramblecross, and the mystery of the Briar Crown.

## Windows edition

Chapters 1–5 are complete through the Bramblecross homecoming. On Windows, run `npm.cmd run build:windows` after installing dependencies. This uses the Windows .NET Framework compiler and tar.exe. The two standalone deliverables in `review-output` are:

- **Lanterns of Briar Crown Setup.exe** installs per user under LocalAppData, creates a desktop shortcut and opens in an Edge app window when available. The installer is unsigned. For an installed v1.0.0 copy, save to disk, close the game and select **Update**. The installer keeps a sibling backup of the old folder and its shortcut. It refuses to replace unrecognized installations or unrelated shortcuts.
- **Lanterns of Briar Crown - Chapters 1-5.zip** can be extracted and played directly via Play.html. Keep the entire folder together.

Use one location and browser profile for saves. Continue Checkpoint restores the latest checkpoint. Closing the window does not save subsequent steps. Use Save & Load → Save Slot before stopping. Copy progress with Save to disk before moving. No web server, network connection or developer tools are needed for play. The portable folder contains the game, six music tracks, artwork, icon and instructions. Developer saves and design previews are excluded.

To check a packaged build, set `LIAMS_PORTABLE_URL` to the absolute file URL of the extracted Play.html and run `npx.cmd playwright test tests/journey.spec.ts --workers=1`. Clear that variable to return to the web build.

## Current Status

The illustrated adventure runs from Hearthhollow through the return to Bramblecross. Choose **New Adventure** to play from the beginning. **Continue Checkpoint** resumes the most recent checkpoint. Save your current adventure in a named slot before starting another one.

Current features include:

- character creation
- tile-based exploration
- dialogue and quest flow
- turn-based combat
- companions
- inventory, equipment, and battle pouch
- item-granted combat skills
- hero XP and level-up choices
- Chapter 1 story arc through the Root Cellar and report-back scene
- Chapter 2 Westroot Trail, Three-Door Hollow, Crown Door Den, and clean/messy Roadwatcher outcomes
- Chapter 3 Rootmarket, Hold Bell, Witness Stones, Cargo Siding, Split Hall, and Rootbread Promise routes
- Chapter 4 Lower Gate, Survey Station, Rootwater, Underway, Listening Mile, Relay Post, and Briarhold handoff
- painted Chapter 1–5 maps, portrait integration, scene art, and custom item icons with fallback-safe presentation

## Chapter 1

**Chapter 1: The Road That Lied**

The road was not simply dangerous. It was being lied about.

The player begins in Hearthhollow, follows evidence onto Lantern Road, briefs Enna in Bramblecross, investigates the old Root Cellar, discovers the Briar Crown mark, and receives the next lead: Westroot.

## Chapters 2–5

See the [current playthrough guide](docs/playtest-notes/chapters-1-5-draft.md) for the latest verification and the combat and narrative changes.

Chapter arc:

1. **Chapter 2: The Westroot Trail** - playable through the Three-Sign Hollow, Crown Door Den, Roadwatcher consequences, and First Westroot Gate.
2. **Chapter 3: The Hidden Root** - release-candidate route through Westroot and its Willow-sealed cargo resolution, with human-playthrough signoff and a checked-in Chapter 4-ready fixture.
3. **Chapter 4: The Riddle Road** - illustrated release candidate through the Folded Map, Underway, Listening Mile, Lio's message, Relay Post, and Briarhold lead, with full-story owner signoff.
4. **Chapter 5: Briarhold Waystation** - illustrated rescue from the ridge approach through all captives, original evidence, the reunion, both wilderness return routes, public homecoming, and Enna's private ending. Existing carriage checkpoints continue into the new aftermath. See the [full-greybox record](docs/playtest-notes/2026-10-15-chapter-5-full-greybox.md) and [executable contract](docs/story/chapter-5-vertical-slice-contract.md).

Implementation should move in vertical slices: executable chapter contract, central-interaction graybox, scale-correct map contract, data and placeholder map, critical path, automated QA, human playthrough, production art, painted-map alignment QA, and release-candidate QA. The completed Chapter 4 process and its retrospective are documented in [`docs/planning/chapter-4-development-process.md`](docs/planning/chapter-4-development-process.md) and [`docs/playtest-notes/2026-09-04-chapter-4-completion-retrospective.md`](docs/playtest-notes/2026-09-04-chapter-4-completion-retrospective.md).

## Run Locally

For a built copy run `npm.cmd run play` to open the game on this computer. If starting with a fresh checkout, run `npm.cmd install` and `npm.cmd run build` first. For live development use the following commands.

```bash
npm install
npm run dev
```

Use the ordinary server URL for the player experience. On a local development server only, append `?tools=1` to expose chapter fixtures and internal checks. Opening a fixture replaces the local checkpoint.

## Recommended Build Check

```bash
npm.cmd run build
```

## Test Checks

```bash
npm.cmd run test:rules
npm.cmd run playtest:chapter1
npm.cmd run playtest:chapter2
npm.cmd run playtest:chapter3
npm.cmd run playtest:chapter4
npm.cmd run playtest:chapter5
npm.cmd run playtest:smoke
npm.cmd run playtest:relay
npm.cmd run playtest:journey
```

Use the fast pre-production gate, Chapter 4 affected gate, or full suite with:

```bash
npm.cmd run verify:fast
npm.cmd run verify:chapter4
npm.cmd run verify:full
npm.cmd run verify
```

## Asset Maintenance

Shipped game assets live in `assets/maps/`, `assets/portraits/`, `assets/scenes/`, and `assets/icons/`. Source art, alternates, concepts, and proof work live under `assets/reference/`.

```bash
npm.cmd run audit:assets
npm.cmd run optimize:assets
```

`dist/`, `test-results/`, and local Vite logs are generated and ignored.

## Smoke Playtest

```bash
npm.cmd run playtest:smoke
```

## Project Docs

Start with [`docs/README.md`](docs/README.md) for the documentation map. Important project docs:

```text
docs/codex-handoff.md
docs/story/chapter-1-story-script.md
docs/art/art-direction.md
docs/art/asset-manifest.md
docs/planning/repository-plan.md
docs/planning/refactor-roadmap.md
docs/planning/chapter-4-development-process.md
docs/playtest-notes/chapter-1-golden-path.md
docs/art/prompts/chapter-1-environments.md
docs/art/prompts/chapter-1-characters.md
```

## Development Principle

Preserve the working Chapter 1 prototype first. Refactor slowly after the baseline is committed.

At the start of a new thread, fetch and compare against `origin/main` before assuming local files are current.

## Art Direction

The game should feel like a hand-painted storybook where the map is playable.

Visual direction:

- storybook fantasy
- hand-drawn / hand-painted feel
- subtle painterly texture
- warm, readable environments
- gentle whimsical humor
- sincere adventure tone
- mostly clean UI with parchment-inspired story panels

## Short-Term Roadmap

1. Follow the [Chapter 5 executable contract](docs/story/chapter-5-vertical-slice-contract.md) and its checked-in `public/saves/chapter-4-complete.json` entry fixture.
2. Review the expanded infiltration narrative in the mechanically accepted Captive Lanterns / Bracken / carriage-rescue slice before expanding the full graybox.
3. Approve a scale-correct movement, trigger, control, fog, and lantern overlay for each Chapter 5 map before and after painting.
4. Preserve Mara's non-combat role, make Lio visibly active before rescue, and keep Bracken's escape from diminishing the rescue victory.
5. Continue staged `src/App.tsx` extraction only through focused Chapter 5 logic seams, not a broad rewrite.
6. Continue the source-art, optimized-runtime, and fallback-safe asset workflow as Chapter 5 lands.
