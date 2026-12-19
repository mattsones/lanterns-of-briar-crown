# Chapter 5 development retrospective

Reviewed through c1afa0f, the December 16 chapter lock. The owner described this as the smoothest chapter workflow so far. Keep the playable milestones and reviewable batches. Move more continuity checking, ordinary play and failure diagnosis ahead of owner review.

## Evidence and limits

This reconstruction uses 14 commits after the Chapter 4 release, the [Chapter 4 retrospective](2026-09-04-chapter-4-completion-retrospective.md), [planning decisions](../planning/chapter-5-planning-decisions.md), [chapter contract](../story/chapter-5-vertical-slice-contract.md), playtest notes, [art decisions](../art/chapter-5-remaining-art.md), [handoff history](../codex-handoff.md) and test sources. It is not a transcript of the other threads. Files document decisions and revisions unevenly. They do not measure owner hours, number of prompts or who first spotted every issue. The uninterrupted illustrated Chapters 1–5 human run is still outstanding.

## What worked and why to retain it

| Milestone | What the owner could judge | What carried forward |
| --- | --- | --- |
| Sep 5 · Decisions and executable rules | Who had to be rescued, what counted as success and what the ending meant | A real Chapter 4 save, testable conditions, route consequences and a record of what remained undecided. |
| Oct 11–12 · [Lantern and boss trial](2026-10-11-chapter-5-interaction-spike.md) | Whether the central interaction worked through the immediate reunion | Mechanical acceptance left room for [clearer lamp logic and feedback](2026-10-12-chapter-5-lamp-and-bracken-prose.md) before committing the whole chapter. |
| Oct 15–Nov 13 · [Full playable draft](2026-10-15-chapter-5-full-greybox.md) | Infiltration, rescue, emotional pacing, both roads home and the ending, without waiting for paintings | Refinements to the hallway, prisoner staging, movement and boss were possible before art approval. The build being playable and the owner being ready for art were separate milestones. |
| Nov 13–Dec 9 · [Maps](../art/chapter-5-painted-map-integration.md) and [art review](../art/chapter-5-remaining-art.md) | Route geometry and lighting, then recognizable faces, scenes and props in context | Approved references, numbered gallery, retained alternatives and explicit decisions made it possible to resume work and distinguish art on file from art actually shown. |
| Dec 14–16 · Return, polish and lock | Reverse travel, brewing, visible paths, combat recovery and the finished ending | Targeted saves shortened repeat play. Fixes became tests. The release record reports 299 automated checks including 21 alerted Bracken replays. |

Chapter 4 had recommended early interaction review, mapped geometry and testing repeat visits. Those investments paid off. The strongest workflow improvement was a **specific question attached to something playable or visible**, with the decision recorded before moving on. Preserve that separation. A mechanics approval does not imply prose approval. A painting approval does not prove it works under the game controls.

## Where owner attention appears to have gone

**Most visible iteration — linked illustrations.** In the numbered 42-piece non-map review, taking the last recorded version per piece, 9 of 18 portraits/icons and 3 of 24 narrative scenes ended at v01. Of the 24 scenes, 13 reached v03 or higher. This excludes maps and later return items. Version labels are a proxy for iteration, not owner rejection counts. First Grille Sight v07 and Cart Rescue v12 share a seat, cart, chamber and sightline. The order of work matters. Resolve the hardest physical action first, then reuse its accepted layout for the view through the grille and the reunion. Compare frames together and check hands, eyelines, duplicates, wardrobe, injuries, prop orientation and light before presentation.

**Most consequential repeat play — Bracken.** The owner requested a small difficulty reduction. Lowering damage helped a controlled route, yet the owner still lost and observed all four enemies carrying Guard. The owner’s save exposed the importance of shield renewal. The eventual response included expiry of unrenewed Guard, companion protection and better recovery. The [balance suite](../../tests/chapter5-balance.spec.ts) preserves six exact-checkpoint runs plus fifteen companion/preparation variants. Three seeds are repeatable examples, not a win-rate estimate. Next time record turn-by-turn HP, Guard granted, spent and expired, target, debuffs, available healing and turns without progress before adjusting damage. Reproduce the reported experience first.

**Most preventable friction — connected play.** [Automatic arrivals](2026-10-18-chapter-5-automatic-scenes-and-hallway.md) and [removing routine Back clicks](2026-11-20-chapter-5-direct-movement.md) required owner input. A button can be working correctly and still interrupt every step of a journey. Later changes covered harvesting after taking the other path, the bridge from different directions and help from Hesta. Test two connected rooms forward, backward, after a changed objective and after reload. Play with ordinary gear and a short phone viewport. Leave markers both on and off in separate runs.

**Most important creative input — what feels right.** The owner asked for sustained, immersive prose after trying the mechanics. The later request for more opportunities to act complements that preference. Keep the detail and put the action where the player is ready to do it. An action such as climbing to see the route earns a click. Closing an unchanged panel to walk away rarely does.

## How to classify feedback

| Kind | Chapter 5 example | Responsibility next time |
| --- | --- | --- |
| Defect or contradiction | Duplicated Lio-like figure, impossible prop perspective, unavailable reverse-route pickup | Check before review, repair, then recheck neighboring scenes or routes. |
| Previously established direction | Revealing facts outside the current sightline, dialogue audible near guards, repeated text after returning | Apply the writing rules and inspect the rendered sequence. Do not ask the owner to restate the rule. |
| Taste or new world decision | Distinguishing Hearthvale elites from Rainroot locals, keeping combat buttons text-only | Owner chooses the direction. Record its scope and use it for subsequent work. |
| New feature or refinement | Bracken’s collectible sabre, court recovery, optional map dots | Record as a change to scope. Identify interactions with existing saves and scenes. |
| Balance or feel | “Slightly easier,” a rescue that feels urgent, room for an emotional pause | Owner defines the desired experience. I reproduce it, diagnose causes and show a small comparison. |

## Reusable self-review before presenting a build

1. **Read it as a first-time player.** Hide author notes. For each choice, identify what the player has seen, heard or been told. Check objectives, map labels and buttons for spoilers. In a rescue, name the person at risk, visible danger and immediate action. In a safe stretch, look for humor, curiosity or a companion’s individual habit.
2. **Play it without shortcuts.** Use the preceding chapter’s real save once. Then use focused saves to exercise a missed clue, alternative route, revisited room, downed companion, loss, recovery and reload. Check keyboard, map clicks and phone controls. Observe what the next choice actually changes.
3. **Read the last scene, this scene and the next together.** Look for repeated setup, unexplained movement, long reading runs and silent results. Keep the political complexity. Offer a small action where the player can participate. Preserve uninterrupted emotional beats where appropriate.
4. **Inspect the actual pictures together.** Compare the cast sheet, neighboring image, map and current candidate at game size. Verify people count, posture, restraints, doors, props and light against the current state. Repeat after integration.
5. **Report only what matters.** State what changed, what I caught and fixed before showing it, which paths I actually tried, remaining uncertainty, where to start and the specific creative decision still needed.

## Tools worth building, in order

1. **Route and reading report.** Extend existing Playwright routes to capture visible narrative between meaningful player actions, words, scroll distance to the next action, repeated text and clicks spent closing panels. Record a screenshot and checkpoint for flagged moments. Flag for editorial review, never fail a scene just for length. First comparison: the 396-word Briarhold approach versus the opening in Hearthhollow.
2. **Linked scene gallery.** Extend the Chapter 5 gallery approach with reference portraits, previous/current/next frames, accepted map crop and a short list of facts that change or stay fixed. Build the gallery automatically from scene IDs and assets. I inspect the results visually. A file check alone cannot verify a pose.
3. **Combat replay report.** Reuse saved fixtures and deterministic seeds. Print an exchange-by-exchange explanation and compare the same team before and after a change. Add representative low-resource runs and track stalled turns. Build before reworking dodge, criticals and growth.
4. **Decision and review log.** Keep one current list linking each decision to its scope, implementation and verification. Archive historical status. The production notes still contain earlier “awaiting integration” language alongside later approvals. A fresh thread should find the current answer first.

## Suggested workflow for the next chapter

- Agree on the emotional promise, ending, constraints and one risky interaction. Carry forward established preferences without another questionnaire.
- Play a short section with representative writing and real movement. Include one quiet beat, one decision and its visible consequence. Ask whether the experience feels right.
- Complete the schematic route, run self-review, then offer one uninterrupted chapter playthrough with optional saves for focused repeats.
- Review layout and the most demanding linked composition first. Present routine art in cohesive groups after internal checks. Compare the actual playable result on desktop and phone.
- After final changes, replay affected paths, run the full gate, and offer a clean chapter run. Keep a separate whole-game milestone.

### Compact handoff for each review

- **Decision requested** — one question the owner is best placed to answer.
- **Start and stop** — a save or button, destination and what is new.
- **Already checked** — routes, failure/retry, devices, art continuity and fixes made.
- **Still uncertain** — a specific tradeoff or untested condition.
- **After review** — record the decision once and apply it wherever it belongs.

For the next retrospective, count owner-reported defects separately from preferences and scope changes. Track repeated corrections of the same type, requests to replay unchanged material and issues caught before presentation. A productive creative discussion is not a process failure.
