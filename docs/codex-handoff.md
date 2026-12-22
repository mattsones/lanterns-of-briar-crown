# Liam’s Game — Codex Handoff

This file is the starting point for Codex.

Story-writing work must also follow `docs/story/writing-rules.md`. Singular characters use he/him or she/her; *they/them/their* is reserved for genuinely plural antecedents.

## Chapters 1–5 locked for Liam

The owner accepted the final companion die and closed the improvement pass. Treat Chapters 1–5 through the Bramblecross homecoming as the finished family edition. Limit changes to confirmed defects until the owner reopens development. Companion training stops at 5. The future level 7 assistance preview is intentional. See the [desktop review and verification](playtest-notes/desktop-ui-review.md) and [Windows packaging instructions](../README.md#windows-edition). Older development milestones below are historical.

## Windows edition v1.0.1

The approved offline UI pass keeps the Chapter 1–5 story and save format intact. The welcome screen and character creator share Settings, with ancestry-aware name suggestions at creation. The lantern is the game and Windows icon. See `src/components/GearTab.tsx` for equipment and pouch selection and `src/components/JournalTabs.tsx` for Character, Quests and Recipes. The [journal design study](planning/journal-study.html) uses sample data. The live menus use actual saves and learned recipes.

Setup recognizes the original v1.0.0 folder by file hashes, backs it up and preserves the launch path. A future installer will need to recognize v1.0.1 as well. Closing the game does not trigger a save. Continue Checkpoint reads the latest checkpoint from the same browser profile and file location.

## Playthrough revision

**Desktop UI review.** See [desktop findings and capture instructions](playtest-notes/desktop-ui-review.md). The map and interface pass now includes Chapter 5 Scene and Map navigation, a compact Folded Map, starting-step highlights, persistent victory rewards and keyboard focus restoration. The training column shows three steps with an earlier-level history and a faded hint. The level 7 field die is wired into noncombat checks and previewed in training. Levels still stop at 5. See the [assisted roll](planning/companion-roll.html) for a separate playable example. New Adventure compares all eight races, starting HP, attributes and signature moves using the same player builder as Chapter 1. Desktop exploration keeps the map, objective, party and movement controls together. Companion orders are selected on ability cards. A three-level training window includes interactive clasp and specialization paintings. The [levels 6–10 proposal](planning/companion-levels-6-10.md) is for future chapters. Keep the playable cap at five. Saved adventures uses ten illustrated slots with naming and confirmation after selection. All shops use selection followed by a separate transaction. The Potion Shed and camps show ingredients, results and chance before committing. Bubbleburst Tonic, Minty Trail Mix and Healing Fizzpop use Craft targets 6, 7 and 8. The first Silver Fizzpop with Hesta still succeeds automatically. Combat now has a desktop log rail, a fixed action area and a free order selector on each conscious companion’s card during the hero turn. Orders persist until changed. Shop headers and combat backgrounds reuse location art. Long illustrated passages now use the paged reader. Inventory now has category shortcuts, search, individual copy selection, projected skill damage, weapon formulas, the next damage threshold and effects, and direct healing and pouch controls. Dice next to Music enables visible noncombat 2d6 checks. The default is instant. The setting persists locally and respects reduced motion. The two wooden dice use a painted four-face atlas with separately rendered carved pips. The roll is resolved once by the original choice. Skipping only advances presentation.

**Equipment, training and field actions.** [Development status](planning/equipment-and-progression-plan.md) covers all 17 recipes, the three clasp teachers, six level-five choices and field encounters. The owner chose a final smithy visit during the homecoming. The party returns to Bramblecross, so the local smithy appears beside Willow Market after the welcome. Preserve the approved portrait picker, individual copies and the equipped and pack distinction. All 17 fitting icons and five materials are illustrated. Six revised icons use natural thorns, rough cloth and bare rivets. See the [balance study](playtest-notes/equipment-combat-matrix.md) for the live one-Guard adjustment. Rest notices now show all three companion lesson paintings. The [Pocket Tricks follow-up](playtest-notes/tilda-support.md) supports retaining four Guard at the Crown Table. The [order study](playtest-notes/orders-balance.md) supports free switching, and the [optional-check study](playtest-notes/optional-checks.md) supports keeping DC 11.

**Briar Relay Post and journal.** Reading the poster reveals the guard. Once the patrol falls, the middle of the room becomes ordinary floor and only the doorway offers a return to the Listening Mile. Read the orders and ledger, then move up from either desk or ledger to the signal stair. Existing Chapter 4 saves can use the stair directly from the ledger. The ledger and lookout use separate views of the same painting. Meeting Tasmine remains a main objective. Her shop has no separate quest. Recruitment stays complete even if the companion falls, and the side quest filter is saved in the browser.

**Tideborn playthrough.** The owner completed Chapters 1–5 as a Tideborn and approved the rocky shoulder campsite painting. Chapter 5 feedback led to changes to the inner door prompt, party placement in the gallery, rescue room markings and movement between the east aisle, escape door and cells. Combat felt fair. Review the reported all-success 2d6 run and explore weapon upgrade crafting as follow-ups.

Read the [implemented changes and audit](playtest-notes/chapters-1-5-player-feedback.md). Preserve existing save keys and use isolated browser contexts for tests. The production end-to-end route now earns its first level at the milestone after discovering the well. Run `npm.cmd run playtest:journey` in addition to the chapter suites after changing rewards or dialogue. Music and effects are independent opt-in settings. The six original tracks are in public/music and the listening page is at /music/listen.html.

## Chapters 1–5 player draft

Read the [playthrough and verification record](playtest-notes/chapters-1-5-draft.md) first. Use the normal URL for the player game. Only the development server with `?tools=1` shows shortcuts. Preserve save keys. The owner approved Finesse v04. Apply the [narrator review](planning/narrator-voice.md) to future changes. Trained opponents can anticipate attacks. Run the all-party combat comparisons after combat edits.

## Prior handoff — 2026-12-16

**Current plan.** Start with [parallel development](planning/parallel-development.md), the [design register](planning/design-decisions.md) and the [playtest rules](planning/character-combat-playtest.md). The approved Briarhold approach now has two additional actions and a saved lookout choice. The [next pacing proposals](planning/chapter-pacing-actions.md) are for review. Use the [journey reporter](planning/journey-report.md) to review action sequences from browser tests separately from uninterrupted human play.

**Character and combat playtest.** The owner resumed implementation and chose **2d6 plus the full attribute**. Use targets 10–13 for this pass. The original d20 and earlier 2d4 discussion are historical. Growth, starting moves and combat effects are being playtested. Consult the [level-up art catalog](art/character-combat-art-catalog.md) after the owner accepts the mechanics and layout. Retain current art and fallbacks until then.

**Review workflow now in use.** Follow the [creative and gameplay guide](planning/creative-and-gameplay-guide.md) and [chapter self-review](planning/chapter-self-review.md). The owner found artwork continuity the most tedious part of Chapter 5. Codex should compare linked frames, references and actual gameplay crops before showing work. Run `npm.cmd run review:chapter` for the diagnostic tools. The [first review](playtest-notes/chapters-1-5-review-pilot.md) documents coverage and findings. No gameplay changes yet.

**Whole-game review.** Read the [Chapters 1–5 consistency review](planning/chapters-1-5-consistency-review.md) and [review agenda and design decisions](planning/chapters-1-5-review-agenda.md) before planning the next changes. The [Chapter 5 development retrospective](playtest-notes/chapter-5-development-retrospective.md) records workflow lessons and proposed self-review tools. The owner endorsed the four priorities in the agenda. Preserve story complexity, restore whimsy and give players more actions during long narrative stretches.

**Chapter 5 approved.** The owner accepted the chapter through the Bramblecross ending and approved the Silverleaf and Rainroot Tusker Bristles icons. The latest balance checks cover the alerted four-enemy Bracken fight with all three companions. Defeat returns the party to a place where the player can prepare before trying again. The uninterrupted illustrated Chapters 1–5 human playthrough remains a separate whole-prototype milestone. [Chapter 5 contract](story/chapter-5-vertical-slice-contract.md) · [Art approvals](art/chapter-5-remaining-art.md)

**Release verification.** The production build, asset audit, and all 299 automated checks passed. These include the 21 alerted Bracken replays, retreat and reload checks, both return routes, the ending, and Chapters 1–4 regression coverage.

**Next story discussion.** Step back and review the direction of the first five chapters with the owner before starting new implementation. Chapter 6 has an early Bramblecross objective to return the borrowed Willowmark Lens to Ada. [Chapter 6 continuity](story/chapters-2-5-story-bible.md#chapter-6-continuity)

## Handoff — 2026-12-09

**Chapter 5 non-map art review is complete.** Private Case Reading v04 is accepted and wired into the playable chapter with the rest of the reviewed scenes, cast, loot and evidence art. Measured Cut v02 stays on file and combat buttons are text-only. [Review decisions and revised candidates](art/chapter-5-remaining-art.md) · [Art review gallery](../assets/reference/concepts/chapter-5-non-map-v01/review.html)

**Signal tower now playable.** The approved v06 maps and scene art use a steep ladder between the guide landing and the signal deck. The party moves first while the officer watches the yard and must subdue him before using the controls. He calls down the speaking tube on his second turn. His portrait appears in combat and on the deck map. Sending the diversion upstairs and opening the amber guide downstairs are separate actions. [Painted map integration](art/chapter-5-painted-map-integration.md)

**Briarhold main floor now playable.** The v03 paintings replace the schematic service landing, hub, inner post, and court. At the foot of the workshop stair, the party can cross to the cooling rack one at a time, confront the workers, or try to sneak upstairs. The guard-bay peek shows the occupied post from cover, with separate art for one or two guards. [Painted map integration](art/chapter-5-painted-map-integration.md)

**Map markers.** The approved **Show map markers** preference controls the plain ivory dots across Chapters 1–5.

**The Rainroot high trail has its own painted map.** The eastern crossing shows the branch at the fork, the shortcut through tusker hollow, and the high trail rejoining at the bridge. The approved western map covers the ridge to Garrick’s clearing. The Chapter 5 homecoming uses the existing Bramblecross town painting from the gate through the square to the watchhouse. [Painted map integration](art/chapter-5-painted-map-integration.md)

**Way home playtest save.** Load [Chapter 5 Way Home Playtest](../public/saves/chapter-5-way-home-playtest.json) from disk to start at the dawn trailhead with Bracken defeated, all four captives rescued, evidence packed, and Liam and Rowan rested. The route choice is open and the pack has the common ingredients for either Silver Fizzpop recipe. The high trail requires stops through the climb, switchbacks, and descent.

**Briarhold narrative uses one panel per beat.** The panel shows the latest action and any newly revealed context. Inspect rereads the current room. [Painted map integration](art/chapter-5-painted-map-integration.md)

## Handoff — 2026-11-23

**Signal tower painting review.** The v06 set has a steeper ladder, a darker lower landing, and a shorter upper well. The lower center screen, ladder ledge, and south and west wall pipes are gone. The amber guide has a closed/open pair below, and the three signal lamps face the receiving yard from the west opening above. Once reviewed, register the two-level route and verify visibility from the guard stair and from the officer's station at the east step-off. The finished hub pair still needs runtime registration. Rainroot return needs a scale and navigation master before painting. [Remaining art checklist](art/chapter-5-remaining-art.md)

**The owner has not reviewed the large non-map batch.** At the next review, walk through each of the 42 new images individually. Explain what it depicts, where it would appear, and which story state it serves, then record the owner's accept, reject, or revise decision before promoting that candidate. The four previously approved Briarhold portraits are included for comparison. [Art review gallery](../assets/reference/concepts/chapter-5-non-map-v01/review.html)

**Playable work in this checkpoint.** The approach, rescue, records room and seal workshop paintings are registered. Records uses the upper-stair entry and left turn behind the spare desk crates. The workshop uses the lower stair, lit crossing, cooling-rack cover and separate east stair to Signals. The owner's approval covers the workshop painting. The hub pair and the new non-map batch are available in review. [Painted map integration](art/chapter-5-painted-map-integration.md)

**Most recent focused checks.** The build and all 106 rules passed. The Chapter 5 browser run passed 57 cases, and the remaining workshop case passed on focused rerun after its text assertions were updated for the revised staging. The art gallery decoded all 46 images, including the four previously approved designs, at desktop and both phone sizes. The owner playtest URL is [127.0.0.1:5185](http://127.0.0.1:5185/).

## Handoff — 2026-11-20

**Interior navigation/layout masters prepared:** the owner asks for a schematic/layout followed by artwork to replace the remaining Briarhold interior graph. [The new reference pack](art/chapter-5-interior-masters-v01.md) proposes **five interior maps total: four new paintings** (hub/landing/inner post/court, records, workshop, signal platform) plus the existing rescue room. A single north-up metre-space plan preserves room footprints/levels, entry convergence and rescue geometry. Detailed stair routes avoid the rough site's gallery-wall crossing; paired landings and shared stair partitions connect crops. There is no new hub/platform shortcut. Records crates and workshop cooling rack actually screen initial crouching cover. The pack contains 17 technical SVG/PNG exports, contact sheet, editable model, offline navigation/light/state review, validation and desktop/two-phone captures. New painting/runtime promotion has not started; layout review precedes painting the hub closed/open pair under the existing art production order. The current game, owner save and prior uncommitted work remain. Read the new art doc for regeneration, checks and the remaining production queue.

**Interior draft verification:** geometric validation passes all four maps in three frames (minimum UI margin 0.217 m). Offline browser review passes **12 map/frame cases**, every one of 27 navigation points per frame, all forward/back aliases and paired crop transitions, actor/light changes, clean view, and the existing rescue closed/open pair; no browser errors, network requests or horizontal overflow. Visually reviewed final whole-floor sheet, phone hub and desktop workshop. The review URL on the owner's running 5185 server returns 200; the exact boss fixture hash remains unchanged. `git diff --check` passes. This reference-only pass does not claim a new game build or chapter regression run. Local changes remain uncommitted.

**Routine Back clicks removed:** the owner's gameplay feedback is implemented as [direct movement from ordinary scenes](playtest-notes/2026-11-20-chapter-5-direct-movement.md). Walking via map click/arrows/WASD now acknowledges and leaves ordinary narration; direction controls sit after the scene text/actions, with one controls group and no generic Back button. Ordinary maps remain visible on phones. Escape is optional. The opening, stealth/investigator choices, first sight, pending battle and rescue emergency retain their locks. Abandoning an officer distraction retains its once-only awareness consequence. Save format, combat and rewards are unchanged.

**Four portrait designs accepted, earlier Sentry identified:** the owner approves Bracken v01, Thornroot Sentry v01, elite Hearthvale guard v02 and the new ordinary Rainroot guard v01. [The current v03 review](art/chapter-5-enemy-portraits-v01.md) includes all four, card-scale previews, exact prompts/native outputs and the side-by-side Sentries. The earlier **Seal-Forged Sentry** already has registered paper/wax art and appears in Chapter 3 Cargo and Chapter 4 Underway/Relay fights. The new **Thornroot Sentry** is the separately defined Chapter 5 root/timber construct, not a replacement. The new Rainroot guard's native 1254 px PNG and 1200 px WebP (223,420 bytes) are retained under `assets/reference/concepts/chapter-5-enemies/`; built-in image_gen was used. V03 standalone desktop/phone review passes with no page errors/overflow. Next is role-aware runtime promotion of the accepted portraits, preserving ordinary/elite/workroom identities despite shared guard mechanics.

**Final direct-movement verification:** production build, all **104 rules**, all **58 Chapter 5 browser cases** (including all six exact-checkpoint fights), development smoke **1**, the **175-image asset audit**, and `git diff --check` pass. The first smoke attempt was interrupted by a development reload while review files were updated; the trace records a second Vite connection and the page reset to the title. A fresh run with files held stable passed without app/test changes or timeout increases. The full Chapter 5 run used the stable 5186 production preview. Reviewed the phone direct-movement capture and desktop four-design/Sentry comparison; portrait review also passes at both phone sizes. The existing bundle-size warning remains; no new full Chapters 1–4/release-candidate gate is claimed.

Leave the owner's updated **http://127.0.0.1:5185/** server running. The isolated 5186 preview is stopped after checks; test contexts did not advance the owner's save. The exact combat fixture remains byte-identical. Work since the November 13 wrap remains local and **uncommitted**, with no new push requested.

**Canonical guard casting and elite portrait revision:** the owner established **Bracken + his elite Thornseal detail as Hearthvale humans**, with **ordinary local station guards as Rainroot humans**. [The planning decision](planning/chapter-5-planning-decisions.md#bracken-and-guard-heritages--owner-decision-november-19), story bible, contract and art queue record it. Bracken remains a regional cellmaster below the operational architect; no title or royal kinship is assigned. Elite guard **v02** uses the Hearthvale reference for face/complexion/hair while preserving the v01 uniform/equipment/pose/room. Native output, optimized reference, exact edit prompt and provenance are retained alongside historical v01. [The current portrait review](art/chapter-5-enemy-portraits-v01.md) uses Bracken v01 / Sentry v01 / Guard v02. A distinct ordinary Rainroot guard portrait remains to be produced. Later runtime art selection must distinguish personnel roles even where combat reuses `thornseal_guard`, preserving individual identity across duty changes. This pass changes reference art/notes only; the running playtest and original save remain on the existing code.

V02 portrait review passed desktop/phone checks at 1280×720, 390×844 and 430×932, including decoded images, exact portrait heights and column counts, no page errors and no overflow. Native image and desktop review were visually inspected; captures and `review-checks-v02.json` are retained. The owner's 5185 server returns 200. No new game regression run is claimed for this reference-art/lore pass.

**Art continued while the owner tests:** [Bracken, Thornseal Guard and Thornroot Sentry first-pass portraits](art/chapter-5-enemy-portraits-v01.md) are saved in `assets/reference/concepts/chapter-5-enemies/`, with native PNGs, all three full prompts, 1200 px optimized reference WebPs, provenance and an embedded offline review. Built-in image_gen produced them; no CLI/API fallback was used. Standalone desktop/phone card-scale checks pass at 1280×720, 390×844 and 430×932 with no page errors or overflow. These are **unregistered candidates**, not owner-approved cast references. The running game and owner save were not altered by this art pass; server 5185 remains available. Review these designs for later portrait/scene promotion while continuing the five remaining map masters/paintings and room/long-narrative scene queue.

**Approach and rescue paintings are integrated into the playable chapter.** Continue on the clean-at-start, remote-synced `codex/chapter-5-vertical-slice` branch. [The integration record](art/chapter-5-painted-map-integration.md) describes the registered assets, controls, state layers and tests. The 2048-wide approach v05 and paired rescue v02 backgrounds now render in `Chapter5Spike` through a bounded `Chapter5PaintedMap` adapter; `App.tsx` and the Chapters 1–4 map engine are untouched. Other rooms and the Rainroot return remain schematic pending their own paintings.

**Movement:** use arrows/WASD for individual master-aligned footsteps, or click an adjacent named landmark to follow its checked corridor. The north-of-E grille requires returning south before entering around the table. The gallery's left exit returns to the inner post. Controls stay outside the illustration; optional `Show paths` starts off. The opening keeps the hero on the road until the silent climb. Runoff is labeled **Runoff streambed**, matching the owner's no-maintained-path direction.

**Saves:** existing story nodes, checks, puzzle/combat/rescue/reward behavior and version-1 payloads remain. Nullable `mapWaypoint` records intermediate travel while `node` retains the last story anchor; missing fields default to named anchors. Invalid cross-map/emergency/dialogue positions reject. No new roll, auto-interaction, heal or loot grant accompanies a footstep. The normal checkpoint label updates on movement. The exact boss export remains unmodified.

**Art states:** closed/open/wedged grate; actual frozen/current boss roster; Mara and conscious companion staging; released/caught/braked cart; hidden/revealed brake rod; closed/open cuff; fallen Sentry; Bracken's closed escape door; one-time sabre; cell bars and exclusive bundle/legacy porter states all follow existing flags. Actors use existing portraits/icon fallbacks while dedicated Chapter 5 art is queued. The fixed paintings receive no duplicate night mask. Native sources and the offline review remain reference records; selected optimized derivatives are now under runtime folders.

**Verification:** production build, all **102 rules**, all **56 Chapter 5 cases**, development smoke **1**, and the **175-image asset audit** pass. The Chapter 5 broad run passed 55; its old phone scene-history test assumed one ridge-to-runoff step. It now explicitly traverses the new root-bank waypoint in both directions and passed a focused production-preview rerun. No game-code fix or timeout increase was needed. All fourteen new art cases pass, including six exact desktop/phone frames, no page errors or overflow, light/rescue/cell/loot/grate states, opening and fallback navigation. Seven reviewed frame captures are retained under `assets/reference/concept/environments/chapter-5-runtime-integration-v01/`. The cart derivative has alpha min/max 0/255; the exact owner fixture's SHA-256 remains `86EE2AA8FE93A73688536DEBBD750DF2E02D177C32AA7477AB26ACAAA818CB21`. `git diff --check` passes; the existing bundle-size warning remains. This is the affected-chapter gate, not a new Chapters 1–4/full release-candidate run.

**Server:** the owner's requested development server was refreshed on **http://127.0.0.1:5185/** and returns 200 with the integrated art module. Leave it running. The isolated 5186 verification preview is stopped; tests used independent browser contexts and did not advance the owner's save. The November 18 integration is local and **uncommitted**; no commit/push was requested for this pass.

**Next steps:**

1. Owner playtest the illustrated approach and both guide-light rescue states, including keyboard/backtracking, phone framing, sabre pickup and the service-court rest. The ordinary puzzles, emergency and exact saved fight retain their accepted behavior.
2. Finish coordinated masters/paintings for hub, records, workshop, signal platform and the long Rainroot return. Keep the shared old-station architecture and explicit inter-room connections.
3. Follow [the room/long-narrative scene-art queue](art/chapter-5-scene-art-plan.md): most Briarhold rooms, grille first sight, rescue/reunion, court rest, return, homecoming and private case wall. Establish missing faces before group paintings, reuse matching accepted scenes, and audit long narrative gaps across Chapters 1–5. Add bespoke enemy/cast and sabre/Measured Cut art with fallbacks.
4. Inspect every new image in desktop/phone frames, then run the illustrated release-candidate gate and uninterrupted Chapters 1–5 human playthrough. Automated map checks do not close the human pacing/art review.

## Previous Handoff — 2026-11-13

**Night wrap: Bracken loot and court recovery are implemented.** Continue on `codex/chapter-5-vertical-slice`; tonight's narrative, boss-balance, art and mechanic work are included together in the owner-authorized wrap commit/push. Bracken's Sabre is a once-only route-table pickup after Lio is rescued: Rare, +1 Might / +2 Precision / +2 Guard, Measured Cut (1d10 + floor((Precision + Guard) / 3) + 1, piercing). It does not auto-equip or add itself to shops. `brackenLootClaimed` survives slots/disk/checkpoints and prevents a repeat grant even if the item is later sold.

**Rest before the return:** once Lio, Sella, Orren and Hesta are all safe, the service court offers a deliberate food/water/medical pause. It fully heals the hero and recruited active companion, reviving a downed companion without consuming items. `postRescueRested` records it and gates departure; the existing evidence, Celia-account and sibling-reunion gates still apply. The rest is available while outstanding originals are being gathered. Older not-yet-departed saves receive unearned defaults; older already-departed parties mark the rest spent without healing or retrospective loot. Save changes are additive v1 fields. New unit coverage checks early/repeated/absent-companion/sold-item/legacy boundaries; a new phone browser case checks loot, recovery and reload together. The ordinary and legacy full paths also use the new actions.

**Current art status:** the owner accepted the approach and rescue-room compositions and authorized the mechanic wrap. All sources, prompts, selected candidates, technical masters and review tools are saved in the repository. Master revision 4 preserves the off-road shelter, wet natural runoff, grille above E and ordinary free-wheeled cart; no floor tracks lead to the stairs. The paired rescue light states and separate alpha cart are inspectable in the 5185 review. These paintings are still reference assets, **not registered runtime maps**; the active chapter UI is schematic. Do not claim final painted-map alignment or scene-art integration is done.

**Next session, in order:**

1. Human-check the new sabre pickup and the service-court recovery from an owner checkpoint. Review the weapon sidegrade and the quieter pacing; preserve once-only save behavior.
2. Integrate the accepted approach/rescue paintings through a bounded Chapter 5 map/frame adapter. Keep explicit node movement, arrows, interaction gates, fallback icons, marker clearance, guide-light variants, cart/cuff/brake/grate/actor states and the existing save IDs. Do not paste schematic coordinates onto the painting. The reference review proposes subdivided travel nodes; they are not registered yet.
3. Complete coordinated masters and paintings for hub, records, workshop, signal platform and the long Rainroot return, inheriting the shared Briarhold plan and corrected ordinary-station architecture.
4. Follow [the new scene-art plan](art/chapter-5-scene-art-plan.md). The owner explicitly wants **most Briarhold interior rooms illustrated as narrative scenes**, and **long narrative passages given scene art**. Prioritize the grille sight, rescue/reunion and court rest, then room establishing/changed-state scenes and the journey/homecoming/case wall. Audit Chapters 1–5 for long-narrative gaps and reuse matching accepted art. Settle missing cast references before group images; add Bracken's Sabre / Measured Cut icons. These scenes supplement maps, not replace movement artwork.
5. Review desktop/phone crops and states as each image is integrated, then complete the uninterrupted illustrated Chapters 1–5 human playthrough and release-candidate checks. Automated verification does not replace that human art/pace review.

**Final wrap verification:** 171-image asset audit, production build, all **97 rules**, Chapter 1 **35**, Chapter 2 **31**, Chapter 3 **12**, Chapter 4 **16**, Chapter 5 **42**, and development smoke **1** pass. This includes all six exact-owner-checkpoint combat replays and the new phone loot/rest/reload case. The first Chapter 5 pass found a legacy cleanup assertion that still expected pre-rest HP; it now checks full recovery, an absent companion remaining absent, and unchanged HP along the safe return. The complete Chapter 5 suite and smoke passed afterward. Chapter 1's golden path uses Dev Tools, so its initial production-preview attempt was replaced with the normal development-server run; no app behavior was changed to accommodate it. The older automated Chapter 1–4 deferral is now closed. The existing bundle-size warning remains; the uninterrupted illustrated human playthrough is still pending. `git diff --check` passes. The isolated 5188 preview is stopped; the owner's development server on **5185** and original save are untouched. `.gitattributes` preserves the exact exported combat fixture's bytes across Windows checkouts.

## Earlier November 13 Work Record

**Rescue room painting candidate produced:** [paired closed/open v02 backgrounds and an independent painted cart](art/briarhold-rescue-paint-v01.md) are saved under `assets/reference/concept/environments/briarhold-rescue-paint-v01/`. The owner accepted the above-E grille and authorized painting. During generation he rejected cart tracks leading to stairs. Current master **revision 4** therefore removes the brass floor strips entirely: ordinary uneven stone landing, freely wheeled workcart, loading steps south, separate east escape door. The amber guide light reveals footing, step edge and brake rather than rails. Both painted backgrounds match the accepted room footprint; actors, movable cart, cuff/brake and future loot remain overlays. Native 1448×1086 rooms export without crop/aspect change to 2048×1536; quality-90 reference WebPs are 354,282 / 314,832 bytes. The true-alpha cart has a trimmed 448×384 PNG/WebP display export. All five generation/edit prompts and native outputs are retained. V01 backgrounds contain the rejected strips and are historical only.

The review now switches both painted room states via **Guide lamp open**, compares geometry via **Rescue painting v02**, and can hide **People / staging markers** while retaining the cart. The brake rod is hidden in the closed paint and visible in the open paint; release/catch/brake/cuff stages remain independent. Use `?view=rescue&node=grille&clean=1` at the existing 5185 review URL. The light overlay adds no duplicate darkness pass. Build with `build-chapter5-rescue-paint.mjs`, then `build-chapter5-masters.mjs`; all model checks and six desktop/phone browser frame/view checks pass. Reviewed both-light comparison, all eleven anchor views and phone captures. Pixel-perfect painted collisions and runtime promotion still await art review/integration.

One runtime prose paragraph now describes uneven paving/step edge instead of brass floor guides; current bible/contract/planning/art references match. No combat, rescue, save or reward behavior changed. Build passed. All **94 rules** and **41 Chapter 5 browser cases** were verified: 133 cases passed in the combined development run; two browser cases were interrupted by a dev-server reload and then passed on a stable 5188 production preview (successful-hiding signals and exact owner hammer seed 41, 19 hero HP / 2 Rowan HP). No fix or timeout increase was used for those reruns. Existing build-size warning remains; older-chapter browser/full release-candidate gates were not rerun. The 5188 preview is stopped after checks; owner's 5185 dev server remains. Changes are uncommitted.

**Next mechanics notes, explicitly queued by the owner while painting continued:** Bracken should leave a useful weapon or worthwhile valuable; after all prisoners gather, the party needs a rest/healing pause before returning to Bramblecross. [Pending Chapter 5 mechanics](planning/chapter-5-planning-decisions.md#pending-chapter-5-mechanics--owner-notes-november-13) records item/balance and once-only rest/save decisions as pending. This supersedes the old no-major-weapon reward restriction. These additions are not implemented yet; do not mistake the art work or existing rescue growth reward for their completion. Keep the next mechanics pass bounded, preserving the accepted fight/rescue and both return routes.

**Rescue grille moved above E at the owner's suggestion:** the Briarhold master pack is now **revision 3**. G is `(43.9,14.0)`, north of E `(43.9,17.3)`, with its wall aperture at y=14.2–15.3 and the separate doorway farther south at y=17.8–20.7. The reference route is E ↑ G ↓ E, then down to the lower bend/right into the room after first sight. The party no longer passes the doorway to reach its observation point. The route table moves 0.4 m north, gallery extends 1 m north for phone marker clearance, and upper entrance jamb moves 0.3 m south. Three checked rays see Lio/cuff, brake assembly and the first step without crossing the table or Mara's console; this does not reveal the obscured brake rod before the guide lamp opens.

All model checks pass, including the observation route's body footprint staying north of the doorway and sight/gate order. Six offline browser frame/view cases pass with E-to-G/back movement, unchanged 0.263 m approach / 0.215 m rescue minimum model clearance, no errors or overflow. Reviewed new grille captures at desktop and both phone sizes. The review accepts `?view=rescue&node=grille`; the old lower-grille sheet is preserved for comparison. This is a master/reference correction for the future rescue painting, with no runtime/save changes and no new full game regression claim. Approach paint remains v05 and keeps its runoff/shelter corrections. Use revision 3 for rescue art. Work remains uncommitted.

**Approach painting started after owner master approval:** [paint candidate v05](art/briarhold-approach-paint-v01.md) now lives under `assets/reference/concept/environments/briarhold-approach-paint-v01/`. Built-in imagegen produced the first paint from the approved layout/light master, followed by targeted architecture corrections. During generation the owner explicitly corrected the lower route to a **wet stream/culvert, not a path**, and the abandoned waystation/shelter to **farther off the road**. V05 preserves a single maintained gate road; the ruin sits farther west/uphill across an unmarked overgrown scramble, and shallow runoff leads below the terrace into an unbarred culvert mouth. The gate, work window and exterior night-light contrast remain aligned. Keep those corrections in future art; do not restore the neat brown lower footpath or shelter road spur.

The master pack is revision 2, with shelter/scramble coordinates following the correction and no changes to quest IDs, gates, right-side station geometry or runtime movement. Its original layout is retained beside the paint sources. Native paint is 1672×941; lossless/quality-90 reference exports normalize to 2048×1152 (334,964-byte WebP) with no crop. All five native passes and full prompts are preserved. The existing review page embeds the optimized v05 candidate and can switch back to geometry, with phone/desktop markers, paths, clearance and optional light footprints. Painting carries fixed night values; its overlay adds no duplicate darkness mask. Use `?view=approach&clean=1` on the review URL for a clean first look. The ten-anchor sheet and browser captures were visually inspected. Build the paint references, then masters, then run `check-chapter5-masters.mjs`; all geometric checks and six browser frame/view combinations pass. Revised minimum model clearance is 0.263 m approach / 0.215 m rescue. No game save or runtime map was touched, no new full game gate is claimed, and this paint candidate still needs owner review before runtime promotion. Rescue painting is not started. Work remains uncommitted.

**Briarhold layout / scale / lighting drafts produced:** at the owner’s request, [masters v01](art/chapter-5-masters-v01.md) now coordinates the site/floor plan, 16:9 approach and 4:3 rescue-room crop under `assets/reference/concept/environments/chapter-5-masters-v01/`. Six SVG/PNG sheets, an overview/contact sheet, shared editable `layout.json` and an offline interactive review cover routes, anchors, explicit aliases/gates, marker clearance, ordinary-light occlusion and closed/open guide-lamp states. The plan brings gate/culvert to the same landing, preserves workshop→platform→inner post, separates Bracken’s east escape from the southbound cart, and stops the cart 0.7 m before the steps. Dense drafting labels stay optional on phones. Proposed travel subdivisions/framing are not registered in the game. The guide lamp branches to the hub and high rescue opening without a bent beam.

`node scripts/build-chapter5-masters.mjs` passes geometric checks (all path samples ≤0.025 m, three display frames, all cart/fallen-Sentry states); `node scripts/check-chapter5-masters.mjs` passes six offline browser frame/view combinations, exact image/marker sizes, aliases/backtracking, light/stage changes, clean view, no page errors and no overflow. Visual frame captures and reports are retained beside the sheets. The development URL returns 200. This work changes reference art/docs/scripts only and never accesses the owner’s save. Review these drafts before painting; final illustration, runtime alignment, and release-candidate work remain pending. These additions and the prior November 13 edits are uncommitted.

**Owner approval: Chapter 5 is ready for artwork.** After the continued playtest and latest boss-balance correction, the owner says, “that looks good. i think chapter 5 is ready for artwork now.” Treat the complete greybox and its current narrative/encounter behavior as the accepted art foundation. The next phase is coordinated scale/lighting masters, then finished art and immediate painted-map alignment checks. [The Chapter 5 art-production handoff](art/chapter-5-art-production.md) defines the seven-map queue, cast/scene work, reuse, and review requirements. Start with the Briarhold site/floor plan, Outer Approach master, and Crown Table/rescue master. Map compositions and lighting masters are not yet approved. Earlier review/unresolved notes below are historical and are superseded by this approval and the implemented fix. The previously deferred older-chapter regressions and uninterrupted illustrated Chapters 1–5 playthrough remain release-candidate work.

**Latest owner-authorized balance fix:** the Chapter 5 boss now discards unrenewed enemy Guard before each new round's intent effects. The full 4/5 grants remain, with actual gaps in coverage rather than permanent shields on all four enemies. Rowan's conscious Defend Me / Shielding Step also gives him 4 Guard in this fight after he acts; bypass still applies and stronger hero Guard is not copied. `src/game/chapter5Combat.ts` provides the bounded pure helpers; the existing combat engine calls them only when the boss profile is active. Battle badges/help explain the temporary shields and Rowan's protection. Enemy HP, dice, the four-enemy alerted roster, preparation effects, rewards, saves, and Chapter 1–4 behavior are preserved.

The owner's exact pending-boss export is preserved byte-for-byte at `tests/fixtures/chapter5-alerted-owner.json` (SHA-256 `86EE2AA8FE93A73688536DEBBD750DF2E02D177C32AA7477AB26ACAAA818CB21`). No equipment, HP, command, supplies, progress, or frozen profile was altered to obtain a win. Six sampled varied-roll/mixed-target replays passed with hammer-only or mixed Rootbind/hammer offense: hero HP 17–34 at victory, 4–7 saved pouch items consumed, and Rowan down once across the six runs. Rootbread Respite and healing still matter. `tests/chapter5-balance.spec.ts` is now part of `playtest:chapter5`; four additional rules cover expiring Guard, preserved ordinary combat, fresh renewal after a break, and Rowan's conscious/action/command boundaries. These sampled checks do not guarantee every roll sequence; the owner has since accepted readiness for artwork. The original slots remain untouched. The earlier investigation below is retained as the reason for this fix.

The owner continued the Chapter 5 playtest and requested three narrative revisions. Orren's workshop release now introduces Bramblecross first, includes whispered introductions, then gives his Hollis/cellar memory before he looks back toward the bound supervisor. The public homecoming specifically quiets when **Lio** needs to sit.

The climax now presents one clear danger: Lio is cuffed to a low wooden cart on a slope above steep stone loading steps. The grille establishes the cart, brake, and steps before the fight. Defeated Bracken kicks the brake handle up to force a choice between pursuit and saving Lio, then escapes with the cipher as the hero turns toward the cart. Mara screams, Lio struggles with his cuff and jams the wheel, and the conscious companion slows the cart with his shield, her timber wedge, or his grip. The three existing actions are **Save Lio — catch the cart**, **Pull the brake**, and **Open Lio's cuff**. Short sentences and cart/brake/cuff language replace the emergency's shutter/siding/control exposition. Existing saved stages, the light benefit, unlit check/injury cap, once-only reward, and no-companion route remain intact. The map label is **Lio's cart**, and the production contract now includes the loading steps and stopping space. Planning, bible, and shared writing rules reflect this presentation. The owner's artwork-readiness approval covers this revised narrative; preserve these physical facts in the art masters. No Chapter 1–4 regression run is claimed.

The owner's next playtest finding is that the alerted fight is too punishing without ideal preparation; he requests only a slight reduction. Each of Bracken's, the Thornseal Guard's, and the Thornroot Sentry's two attacks now has a flat damage bonus lower by **one**. HP, dice, Guard/Shaken/bypass effects, the four-enemy alerted roster, and lamp/workshop advantages are preserved. Earlier Chapter 5 guard/personnel encounters share the gentler guard damage. In an isolated midpoint-roll comparison with unchanged standard gear, shelter-recoverable full HP, defensive Rowan, no lamp/workshop preparation, and at most two Healing Fizzpops, the previous profile lost and the revised profile won at 15/50 HP. The new ordinary-alerted browser regression covers that route without inflated stats or equipment; it is a viability check, not a guaranteed win rate. Reload the pre-combat checkpoint/resume the fight to rebuild enemies with the new numbers. Cohesion and the executable contract record the tuning.

**Earlier checkpoint failure, resolved by the fix above:** the owner still lost from his actual save after the one-point damage reduction and reported all four enemies sitting at Guard 4/5 after the first two exchanges. Exported the open game's pending-boss checkpoint through Save Current to Disk and tested a separate copy on 5186. Liam had 50/50 HP, Rowan 22/22 with Defend Me, the Pebbleknock Hammer, Rootbread Charm, Warden Chain, and Giggleleaf Cloak. Both lamp and workshop preparations were already complete; the frozen roster contained all four opponents. A natural-roll playthrough reproduced defeat after Rowan went down, despite using the saved healing supplies. Seeded replays permitting attacks on both party members also lost. The previous fixed 0.5 roll always targeted Liam and missed this companion-collapse failure mode. Trial Guard/HP reductions ran only in isolated browser contexts and were not retained. The one-point attack reduction remains, followed by the tested Guard/Rowan correction above. The owner has now accepted readiness for artwork. The original checkpoint and named slots were not advanced or overwritten.

For the owner's Slam question, a focused browser regression using his equipment measures actual enemy HP: with no Shaken, a minimum roll removes **3 HP through 5 Guard**; after the Sentry applies Shaken 2, the same roll removes **1 HP**. Guard-breaking bypasses the current shield but does not prevent later defensive actions from granting fresh Guard. The log also reports HP actually removed, capped by remaining enemy HP. These mechanisms do not identify his particular reported hit without its before/after state. This regression remains part of the expanded browser gate.

Latest verification: production build, all **94 rules**, all **41 Chapter 5 browser cases**, development smoke, and `git diff --check` passed. The six exact-save replays passed on both development and isolated production preview. The mixed seed-41 case additionally passed at 390×844 with no horizontal overflow; desktop and phone victory captures were reviewed. The earlier narrative captures also reported no page errors or horizontal overflow. The existing build chunk-size warning remains. The 5186 production preview was stopped after checks, with the owner's development server on 5185. Chapter 1–4 browser regressions remain deferred as previously requested; no complete `verify` gate is claimed. The November 13 revisions are uncommitted.

## Previous Handoff — 2026-11-11

The owner's Chapter 5 narrative playthrough has resumed. The opening now shows the track to Briarhold's gate before the party stops to collect itself and plan. Mara spots a disused roadworkers' shelter uphill; hand signals establish the route, and the existing continue action is now labeled **Climb silently to the abandoned shelter**. Its outcome describes the quiet climb and arrival under cover. The overlook's unexplained “Mara holds the wrapping steady” sentence is removed. This is a prose/choice-label revision using the existing opening-to-overlook transition, recovery, and save state. Continue the owner playthrough from the shelter before map masters and art.

Verification: production build, all **90 rules**, all **33 Chapter 5 browser cases**, and `git diff --check` passed. Browser checks used the separate 5186 production preview, stopped afterward; the owner's development server remains on 5185. The existing build chunk-size warning remains. Chapter 1–4 regression checks remain deferred as previously requested. At the owner's end-of-night request, preserve these November 11 edits in a commit and push on `codex/chapter-5-vertical-slice`. The full owner playtest is deferred to another session; resume the Chapter 5 narrative/pace review before map masters and art.

## Previous Handoff — 2026-10-18

The latest workshop revision makes the laborer **Orren Pike**, the missing Bramblecross cellar porter, working cuffed to the press. Rowan's conscious, once-only containment is a coordinated rush with the hero and Mara: block the alarm, pin her arms, muffle the attempted shout, bind wrists/ankles, and secure a cloth gag. Releasing Orren is a separate action using the supervisor's cuff key. Warning him instead creates a spoiled-batch diversion to the outer quenching trough. `workshopResolution: "bypassed"` records that attempt; `workshopResolved` grants bench access only until leaving the node. On return the supervisor is working again, the warning cannot repeat, and Orren still needs rescue. Quiet Rowan containment, open combat, or post-Lio surrender secure her permanently. The bench tool/evidence/feed actions remain independent. New `porterAtWorkshop` defaults true; saves already at/opening the old cells or with the porter rescued preserve that older location. Both rescue paths retain the four-present/fifth-transferred accounting and departure gate.

Briarhold's work now serves a single before-first-light escort: receiving poles, canvas, hinges, and wagon screens; counting dispatch packets for road posts; forcing clean transfer copies; and sealing notices claiming Elowen's authority to pass closed roads and collect witness statements. Royal headings and the actual demands are readable only at the bench when collecting the existing false-seals evidence bundle, which now includes a sample notice. The yard/hall/workshop deadlines reach the party through audible orders and visible packing. The same night continues; this adds authored pressure without a real-time countdown. Celia still left earlier, and no new captive or senior culprit is invented.

The workshop revision passed production build, all **90 rules**, all **33 Chapter 5 browser cases**, development smoke, and `git diff --check`. The full route returns after the boss to secure the supervisor and free Orren; dedicated phone/reload coverage also checks returning for Rowan's quiet containment and freeing him early. Reviewed the phone restraint capture. The user server remains on 5185; the temporary 5186 preview is stopped. This is the October 18 end-of-night checkpoint on `codex/chapter-5-vertical-slice`.

Chapter 5 greybox movement now opens first-time or meaningfully changed scenes automatically. Saved `seenScenes` fingerprints compare the description and local opportunities, so unchanged revisits remain on the map with no repeated arrival paragraph; Inspect/E still rereads. Returning with the shim, learning the lantern chart, a changed door detail, newly gathered evidence, or a newly usable companion intervention can surface the relevant scene again. Current descriptions presented after actions are acknowledged before departure. Old saves begin with empty scene history and retain their actual progress; new fields do not grant rewards or solved interactions.

The owner's follow-up asks for a much more immersive, suspenseful central hallway. The first hub visit establishes the rooms; the second quiet/suspicious passage brings the receiving foreman's lamp toward cover, and the third brings two men carrying a timber case past the pier. The hero can hold cover or time a crossing under the load's noise. These are authored, once-only scenes with Mara and specific conscious Rowan/Tilda/Moss action; `hubPassages` and `hubInterlude` preserve their progress and pending choice across reload. The already-alerted assault route and post-boss cleanup use their existing changed-world scenes. Suspicion, workshop noise, sightlines, cloth, breathing, and footsteps shape the prose. The sequence does not change guard personnel or combat preparation.

The next owner follow-up adds one **Might DC 12** attempt to lift the rusted culvert grate, replacing guaranteed entry through that route. Success props it open for a separate crawl-through choice; failure wedges it shut and leaves the receiving gate available. `checks.culvert` saves the result and prevents rerolls across revisits/reload. The attempt changes no alert or resources. Older saves already inside retain access without an invented check. The narrative establishes the barrier before attempting it and describes the actual outcome; the contract/planning/bible now record the revised route.

The latest owner refinement removes advance skill-check announcements throughout Chapter 5. Choice labels name actions; scene prose establishes physical opportunities and risks without naming stats, DCs, or success/failure tables. The grate, both receiving approaches, officer restraint, investigator responses, and unlit brake still resolve their existing checks immediately on selection, with roll details in the outcome. The manuscript, contract, planning decision, and shared writing rules reflect this presentation convention. Existing save/check mechanics are unchanged.

The subsequent whole-chapter perspective review puts the hub arrival in deep shadow behind the pier and limits its first survey to visible paper through an upper partition, work sounds below, and a stair turning out of sight. Room names become familiar through exploration. New `chapter5Knowledge.ts` derives names/icons from existing scene history and earned facts, including legacy progress; map labels, accessible names, headings, objectives, and checklists follow that boundary. The exact legacy hub arrival also updates on load so a continued checkpoint shows the correction; action outcomes and earned progress are retained. The signal platform's yard and inner-post sightlines are explicit. Garrick, the sealwright, Bracken, and the routing cipher receive names through introductions or observed evidence. Concealed party speech is whispered/murmured, and the full approach-to-ending manuscript has been reviewed. See the October 18 record for detailed sources and the unchanged ending/mechanics.

The latest signal-room refinement makes light versus shadow an explicit choice. Mara connects the deliberately bound shutter to opening what the Briars want closed, then assesses the visible post. The oil lamp's branching channel lights the signal stair/central junction and feeds the deeper inner-room shaft. Opening with guards at their post exposes the party and raises Alerted; diversion/defeat first preserves awareness. A later signal returning guards to the lit stair also exposes the party, without a redundant lone investigator. The player can leave it shuttered and return later. Existing flags persist the choice; legacy lit saves keep earned alert on load. Lamp combat/brake benefits and the lightless route remain intact. Inspecting/opening the lamp brings the new text into view. The hub/interludes reflect its light.

The result/scene panel layout is retained. New arrivals scroll to the opening text and focus the scene rather than its last action. The interior puzzles/checks, boss, rescue, rewards, and ending remain in place. See [the October 18 record](playtest-notes/2026-10-18-chapter-5-automatic-scenes-and-hallway.md) for verification and the owner test route. Continue the owner full-route narrative/pace playthrough before scale masters and art.

Verification: the guide-lamp revision passed build, all 88 rules, all 32 Chapter 5 cases, and a clean development smoke run. The broad chapter run passed 31; a stale runoff display-name assertion was updated, and it plus the new light-choice cases passed focused reruns. The ordinary quiet chapter still reaches the ending. Desktop occupied-post and phone diverted-post warnings/results were reviewed without overflow or browser errors, including result focus. The iteration also passed the 171-image audit and earlier hub/companion/grate visual reviews. `git diff --check` passed. Development is running on 5185; the isolated production preview was stopped. At the owner's end-of-night request, commit and push the October 18 work on `codex/chapter-5-vertical-slice`. **Chapter 1–4 regression checks are deferred at the owner's explicit request.** The full verification run was stopped during Chapter 1 after its asset audit, build, and all 90 rules passed; it did not complete the full gate. The 33 Chapter 5 cases and development smoke passed in the preceding focused verification. Next: owner narrative/pace playthrough, then the postponed Chapter 1–4 regression checks before release-candidate/art work.

## Previous Handoff — 2026-10-15

The owner authorized the **full Chapter 5 greybox** after accepting the puzzles/fight, with an explicit reminder to keep the writing descriptive and immersive. The complete schematic route now continues through all four present captives, four individual original documents/material bundles, the safe sibling reunion and Celia account, a long dawn-to-afternoon return, Garrick's warning and both wilderness routes, Bramblecross's public welcome, and Enna's separate private case-wall ending. `chapterFiveClear` is earned only at that closing; the actual saved endpoint is Bramblecross.

Implementation, identities, rewards, legacy checkpoint behavior, owner test route, and verification are in [the full-greybox record](playtest-notes/2026-10-15-chapter-5-full-greybox.md). New bounded modules are `src/game/chapter5Progress.ts` and `src/story/chapter5Aftermath.ts`; the accepted runtime/component remain in place. The guide lamp, officer check, feed payoff, boss profiles, carriage, and Chapter 1–4 navigation are preserved. No final Chapter 5 art is claimed. Next: owner full-route narrative/pace review, then approved scale/lighting masters before production maps.

Verification: the complete `npm.cmd run verify` gate passed all **199 checks**, including 24 Chapter 5 browser cases and 80 rules, plus the 171-image audit and production build. Final narrative changes passed build/rules/Chapter 5 again; desktop and both phone sizes were reviewed. The final phone graph label-spacing adjustment passed build and a direct browser layout/revisit check. The normal build chunk-size warning remains. Development is available at `http://127.0.0.1:5185/`.

Evening wrap-up: the owner asked why the latest-action text and current-scene text appear in separate panels. The upper panel retains the last action's result; the lower panel contains the location description, companion beat, and choices. At the overlook both introduce arrival, making the division redundant. A single continuous story panel with choices below was recommended for the finished presentation; no layout change was requested or implemented in that discussion. Continue the owner playthrough and settle this presentation before production art. The owner then requested committing and pushing the current Chapter 5 work on the existing feature branch.

## Previous Handoff — 2026-10-12

The owner's latest Chapter 5 review grounds the guide lamp and removes redundant/omniscient boss introduction copy. Beside the signal racks, an oil lamp with fixed amber glass and a brass reflector faces a sloping shaft. Woody briar stems have jammed its shutter nearly closed; wear on the stop shows that it previously rested open. Inspect the covered hinge, clear the stems, and raise the shutter. Ordinary warm lamplight then reaches a high opening in the Crown Table room, lights brass floor guides beside painted arrow boards, and makes the carriage's brake rod visible.

At the boss entrance, Mara takes cover once and the selected companion prepares beside the hero. Alert-specific prose shows the actual guard presence. Bracken's glance toward the lit opening and hesitant seal gesture replace advance attack/penalty knowledge. The duplicate numbered roster/counterplay paragraph is removed, along with attack/repair forecasts in the combat opening. Combat feedback explains the lamp's footing benefit only when False Order actually happens. The owner's follow-up adds a visible workshop payoff: the Sentry's feed cord comes away slack at the entrance, and its first damaged repair attempt fails visibly during combat. The existing `sentryRepairUsed` battle field accounts for that prevented opportunity once; an intact feed still restores up to six HP at the same time. Roster and combat/rescue rules, action IDs, and save fields are preserved. The story writing rules now require spelling out numbers at the start of sentences and introducing enemy behavior before named effects. See `docs/playtest-notes/2026-10-12-chapter-5-lamp-and-bracken-prose.md` for the physical model, review, and verification.

Continue the owner narrative review from the revised signal room and Crown Table. The earlier mechanics acceptance and endpoint remain Lio's immediate reunion; full graybox/captives/evidence/return work follows narrative acceptance.

The owner's next follow-up adds a Precision DC 12 check to the records-officer ambush after the tally distraction. Conscious Tilda adds +2. Success stays quiet; a miss gives him time to cry before the hero completes the restraint and raises awareness one level, up to Alerted. General alert recalls diverted guards. Both outcomes secure him and permit desk/captive access, while the shim/key dependency remains. Additive `checks.ledgerOfficer` saves the full result; the removed action and normalization prevent rerolling on reload. Legacy secured-desk saves retain access without an invented check. The scene/choice disclose DC and risk. This follow-up passed build, all 72 rules, and all 20 Chapter 5 browser checks, including both failed routes, reload, door recall, companion boundaries, and the ordinary-loadout battle. `git diff --check` passed; preview stopped, development remains on 5185. Full details are at the end of the October 12 playtest note.

Verification: build, 71 rules, and development-mode smoke passed. All 17 Chapter 5 cases were checked on production preview: the existing 16 passed in the full run; the new disconnected-Sentry case passed its focused rerun after correcting an HP expectation that omitted Rowan's hit. Its first attempt provides no healing and its failure report is not repeated. No application change was needed for that test correction. `git diff --check` passed; the preview was stopped and the test server remains at 5185.

## Previous Handoff — 2026-10-11

The Chapter 5 interaction slice is playable on `codex/chapter-5-vertical-slice`. **Begin Chapter 5 Playtest** loads the Chapter 4-complete fixture and opens the same-night departure. Chapter 4-complete player saves can continue from the captured Relay ledger. The slice covers the physical approach, workshop/shim/drawer dependency, fixed signal chart, 64 pane arrangements, all alert responses, the mandatory Lio sight, saved boss roster/counterplay, and the untimed carriage rescue. The endpoint is Lio's immediate reunion; `chapterFiveClear` remains false.

`src/game/chapter5Runtime.ts` owns a versioned persisted block, schematic node movement, frozen combat profile, battle resolution, and the once-only rescue growth milestone. `src/components/Chapter5Spike.tsx` owns the bounded interaction UI. The existing combat engine is reused. Resources, partial panes, pending guard responses, resolved checks, and rescue phases survive slots/disk/checkpoint reload; unfinished combat retries its saved pre-combat snapshot. The gold counter affects False Order alone, and the workshop prevents one up-to-6-HP Sentry repair.

The full implementation, provisional personnel scope, ordinary-loadout combat check, port-isolation issue, and owner test brief are in `docs/playtest-notes/2026-10-11-chapter-5-interaction-spike.md`. No finished art or whole-chapter completion is claimed.

The owner accepted the slice's mechanics on October 11 and requested a much fuller narrative: sustained description and physical action, less clipped sentence rhythm, and the feeling of infiltrating occupied enemy territory. `src/story/chapter5Narrative.ts` now owns the expanded room manuscript, state-aware revisits, alert texture, companion-specific action/reactions, signal/check consequences, and Bracken's escape. The interface displays scene and outcome paragraphs with more reading space. The first Lio sight and immediate reunion are substantially expanded. Puzzle state, checks, rewards, and the playable endpoint are preserved; narrative review is the next owner step.

Verification: `$env:LIAMS_GAME_PORT='5185'; npm.cmd run verify` passed the 171-image asset audit, production build, 69 rules tests, 35 Chapter 1, 31 Chapter 2, 12 Chapter 3, 16 Chapter 4, 14 Chapter 5, and 1 smoke test: 178 tests total. Desktop four-opponent and 390×844 phone lantern layouts were visually checked. The initial full run hit the previously recorded Chapter 1 downed-companion timeout; that unchanged test passed in isolation and in the subsequent complete gate. The existing build chunk-size warning remains. `git diff --check` passed.

After the narrative revision, the production build, 69 rules, and all 14 Chapter 5 browser tests passed again. The browser gate used a separate production preview on 5186 after a live dev-server run was interrupted by an unsolicited page reload to the title screen; the cause of that reload was not established. Desktop workshop and phone opening/grille/lantern prose were visually reviewed, with no horizontal overflow or page errors. Scene focus now stays on the dialogue container without scrolling past the prose to its last action. The playable development server remains on 5185.

### Next Best Step

The owner's next correction exposed premature desk knowledge and duplicate landing/hub prose. The landing now has its own route-specific scene, including a migration fix for older landing/hub checkpoints. The Ledger Room begins under crate cover: observe a cuffed captive, distract the officer, quietly restrain him, reach the desk, then release the clerk. Chart/drawer actions and details are hidden until desk access; freeing Sella earns her name and spare-key clue. Back/Escape during the distraction returns the officer and leaves alert at least Suspicious. Additive v1 `ledgerOfficerDistracted` / `clerkFreed` fields preserve these stages; old secured-desk saves retain access without an invented clerk rescue.

This staged-room revision passed build, 71 rules, and all 15 Chapter 5 browser checks on the separate 5186 production preview, plus smoke on the 5185 development server. The expanded checks cover desk knowledge gating, the returning officer, clerk release/key-hint ordering, phase persistence, legacy defaults, and distinct culvert/receiving/assault landings. Desktop/phone phase captures were visually reviewed without page errors or horizontal overflow. The preview smoke attempt waited for development-only tools absent from production; its development-mode rerun passed without a source change. The preview was stopped afterward.

The owner's next workshop note removes predicted confrontation knowledge and requires a clear concealed entrance. Workshop arrival now waits until both workers face the press, then enters a storage recess behind a cooling rack. Bench details, Dessa's name, the shim, and the brace-feed coupling remain hidden until the laborer is warned from cover and both workers leave through the outer service door. Only then does the party cross the aisle and inspect closely. Companion observations respect that view, and discovery/action/result copy describes disrupting Briar machinery. Existing `workshopResolved` persistence and independent shim/disconnection effects are preserved. This correction passed build, all 71 rules, and all 16 Chapter 5 browser checks on the production preview. The new browser check covers hidden knowledge with Moss, safe access, independent interventions, and checkpoint reload on both sides of access. `git diff --check` passed; the preview was stopped, and development remains on 5185.

The latest prose review removes unnecessary denials aimed at previous drafts across Chapter 5's scenes and outcomes, including both owner examples about desk access and the officer finding a missing clerk. Present action and physical details establish sightlines, bindings, locks, and machinery; current choice/check/counterplay warnings remain clear. All runtime text, companion beats, combat copy, quests, and authored Chapter 5 key lines were reviewed. Existing drawer browser expectations now use the intact latch/drawer, rather than the removed explanations. `docs/story/writing-rules.md` records the perspective rule for future authoring. This cleanup passed build, 71 rules, all 16 Chapter 5 browser checks, and `git diff --check`; the preview was stopped. Existing saved last-outcome text refreshes on the next action, while room prose uses the current manuscript.

Read and play the staged Ledger Room and workshop sequences from **Begin Chapter 5 Playtest**, including an abandoned officer distraction and reload before/after workshop access. The original mechanics received owner acceptance; these revised sequences and richer narrative await review before completing the Chapter 5 graybox through all captives/evidence, both return routes, and Bramblecross. Then accept scale masters before commissioning final maps.

## Previous Handoff — 2026-09-05

The accepted Chapter 4 branch is merged and pushed to `main` at `5b1c4d3`. Chapter 5 work now lives on `codex/chapter-5-vertical-slice`, with the owner's accepted decisions preserved in `docs/planning/chapter-5-planning-decisions.md`.

The Chapter 5 executable contract is established in `docs/story/chapter-5-vertical-slice-contract.md`, with typed metadata in `src/story/chapter5.ts`, pure consequence and readiness rules in `src/game/chapter5.ts`, and the checked-in `public/saves/chapter-4-complete.json` entry fixture. The contract covers interlocked wings and direct entry, monotonic alerts, 64 pane arrangements, invalid-signal responses, boss support and lantern counterplay, the untimed carriage rescue, all four present captives, evidence preservation, the optional tusker route, and the Bramblecross ending. It also records scene repeat/load behavior, authoring defaults, checkpoint requirements, and map/art gates.

The Chapter 5 story-bible section and story-plan metadata now follow the accepted political ending, replacing obsolete lantern-order, magical-voice, living-mark, and return-through-Westroot alternatives. The unused `livingBriarMarkSeen` save field remains tolerated for compatibility but is no longer a Chapter 5 completion requirement. Lantern restoration is an optional advantage, not an end-state gate.

This is a contract milestone, not a playable Chapter 5. The pure `BriarholdState` and `Chapter5Outcome` models are not yet wired into runtime persistence or UI. The existing playable endpoint remains the accepted Chapter 4 Briarhold reveal; no new title-screen playtest button or final artwork has been added.

Verification: `npm.cmd run verify` passed the production build, 66 rules tests (including 15 new Chapter 5 contract tests), 35 Chapter 1 tests, 31 Chapter 2 tests, 12 Chapter 3 tests, 16 Chapter 4 tests (including the new disk-fixture boundary test), and smoke: 161 tests total. The asset audit scanned 171 production images. An initial full run timed out in the existing downed-companion Chapter 1 test with the title screen in its failure snapshot; that test passed unchanged in isolation and in the subsequent complete gate. No Chapter 1 behavior was changed.

### Next Best Step

Build a small playable Captive Lanterns / Bracken / carriage-rescue spike from the new fixture. Include the workshop–drawer–signal dependency, all alert responses, boss support/counterplay, actual saved state, and desktop/phone keyboard and Back behavior. Run a short owner interaction test before expanding the full Chapter 5 graybox. Finished maps follow the complete accepted graybox and scale masters.

## Previous Handoff — 2026-09-04

The owner completed Chapter 4 and accepted the chapter as good. This closes the Chapter 4 owner-playtest milestone: the full Lower Gate, Folded Map, Rootwater, wildlife, Listening Mile, Relay Post, forged-authority, and Briarhold-reveal path has now received owner signoff.

The owner also completed an uninterrupted playthrough of the entire story through Chapter 4. Chapter 4 is therefore closed as the illustrated release candidate rather than merely as an isolated chapter route. The full process assessment and Chapter 5 recommendations are in `docs/playtest-notes/2026-09-04-chapter-4-completion-retrospective.md`.

The adventure-menu inventory now lets restorative items target either Liam or the active companion outside battle. Each item card uses explicit **Use on Liam** and **Give to [companion]** actions when a companion is traveling with the party. A target already at maximum HP is disabled, capped healing reports the amount actually restored, and a field item can restore a downed companion because 0 HP does not hide the companion target. The existing battle-pouch targeting remains unchanged.

The release-candidate Chapter 1 playthrough also received two stateful presentation fixes. Sending the worried Lantern Road traveler to the discovered camp now removes his roadside portrait, places his portrait at the camp, and keeps the camp's acknowledging dialogue. At the Bramblecross notice board, Ada's missing-crate notice and the cellar reports/copied route order are separate collection actions; each action disappears permanently after its own flag is set, while the other remains available.

The same full playthrough exposed two town-economy gaps. Bramblecross now has a separate equipment shop in the forge-lit southwest building; it carries nearby Hearthhollow weapon and armor patterns but leaves food, restoratives, and ingredients to Willow Market. The Bramblecross gate now opens a route choice instead of automatically committing to the next chapter: Lantern Road back toward Hearthhollow is always available, and the Westroot Trail appears only after the watchhouse briefing reveals it. Once Chapter 2 is complete, that discovered trail remains available for backtracking.

Rootmarket now has a provision-stall shop that returns to the market conversation when closed. Regional catalogs deliberately overlap without becoming identical: Trail Snacks and Fizzberry Handpies travel between settlements, Healing Fizzpop remains a Hearthhollow/Bramblecross staple, and Bubbleburst Tonic is Rootmarket's distinctive restorative.

Final release-candidate verification is green. `npm.cmd run verify` passed the production build, all 51 rules tests, all 35 Chapter 1 tests, all 31 Chapter 2 tests, all 12 Chapter 3 tests, all 15 Chapter 4 tests, and the browser smoke test: 145 automated tests total. The final production asset audit scanned 171 images with every asset within its documented target. The Chapter 1 suite includes focused coverage for field healing, traveler relocation, one-time independent notice-board collection, Bramblecross route choice, and the town smithy.

### Next Best Step

Plan Chapter 5 from the accepted Briarhold reveal. First write its executable vertical-slice contract and spike the Captive Lanterns / false-command boss relationship. Add a scale-correct painted-map contract before commissioning final map art. Establish Bracken Voss, the Thornseal Guard, and the Thornroot Sentry against the existing enemy-cohesion record before producing their portraits.

## Latest Handoff — 2026-09-02

The owner resumed the Chapter 4 playtest from Tasmine's Lower Gate briefing through the westbound Relay approach. The revised Tasmine, Noma, Survey Station, Folded Map clue, shutter, and Rootwater Bridge dialogue flow is accepted. The bridge now keeps a restrained natural river glow, its approach and bridge descriptions occur only once, and every Underway switchback still advances with Right while accepting a painted-direction arrow where appropriate.

Chapter 4 now includes its first clean unaligned-wildlife battle: two Tunnel Rats and one Root Gnawer block the Old Keeper Road before the Posted Detour. Both enemy portraits are integrated, the Root Gnawer is staged in ancient roots without a river or personal lantern, and victory copy treats the animals as territorial without explaining that distinction through rejected-story language. The encounter, save migration, and art record are detailed in `docs/playtest-notes/2026-09-01-chapter-4-rootwater-and-wildlife.md`.

The Posted Detour inspection is deterministic and visibly changes the dialogue. It positively identifies the sign's tree-like device as an old Westroot root-and-road hazard seal, places the new finding first, reports completion, and removes the spent Inspect choice. It does not introduce or deny an interpretation the player has never encountered.

The owner marked movement alignment directly across the Blind Junction, all three Listening Mile maps, and the westbound Relay approach. Those waypoints now follow the painted paving; the Relay approach alone uses a slightly wider path reveal so the adjacent road is not clipped by darkness. Each listening hood now repeats if Liam steps away without listening, but remains silent on later crossings once heard. Old saves infer the two new heard-state flags from downstream progress.

Full implementation details and the exact resume point are recorded in `docs/playtest-notes/2026-09-02-chapter-4-owner-playtest-followup.md`. The production build, all 50 rules tests, and all 14 Chapter 4 browser tests are green after the final changes.

### Next Best Step

Continue the owner playtest from the **Westbound Relay Approach** through the Briar Relay Post, forged-authority comparison, and Briarhold reveal. Do not replay the accepted Lower Gate-through-Listening-Mile stretch unless a regression requires it. After resolving any remaining owner notes, run the full Chapter 4 browser suite and then the deferred uninterrupted Chapters 1–4 release-candidate gate. Chapter 5's illustrated rescue slice follows that milestone.

## Latest Handoff — 2026-08-30

The Chapter 3–4 acceptance seam and Tasmine's smithy received a follow-up pass. **Begin Chapter 4 Playtest** reopens **The Westward Record** instead of dropping the player into Westroot with only a location hint. Committing to Chapter 4 moves Liam directly to the Lower Gate for the existing Bramwell-and-Noma arrival tableau; Westroot remains available afterward. Bramwell, Noma, and Tasmine stage at the gate during the sendoff, and Tasmine remains visibly marked there after Chapter 3 completion.

Tasmine's shop choice is now simply **Visit Tasmine's Smithy**. Every shop uses separate Buy and Sell tabs, purchases show persistent confirmation and updated owned counts, and equipped items can be unequipped from the Sell tab without leaving the shop.

The Folded Map now uses the owner's exact short instruction: **One opaque map, printed differently on each side. Drag any edge inward to fold.** The numbered workflow, Edden clue panel, **Look for agreement**, recorded-state panel, configuration count, folding-table label, and experimentation footer are removed.

The owner then approved moving the puzzle deeper into the Underway. Tasmine opens the Lower Gate first, after correctly stating that Bramwell saw Lio's captors enter Westroot and she saw them leave, but she no longer names or explains the Survey Station before the party discovers it. A new illustrated descent follows fresh wheel tracks to an unmanned waykeeper room that is revealed on the map before entry. At its dusty table, Mara searches underneath and discovers Lio's hook-tail scratch beside a twice-folded rectangle. Three closed route shutters share one selector, so the fold is needed to identify the shutter Lio's captors chose without loudly testing every road. The tempting Survey Shortcut is exposed as a proposed, unopened bore only when that fold is compared with the center selector. There are no explorable wrong branches.

A second new illustrated map carries the party linearly across Rootwater Bridge before the established Underway approach and later construction detour. The river is faintly bioluminescent; a non-glowing road-crew carving and fresh westbound tracks confirm the route. Rootwater adds no puzzle, choice, check, combat, or fixed bridge lantern. The construction detour remains separate and mechanically unchanged. Full details and verification are in `docs/playtest-notes/2026-08-30-chapter-4-transition-and-shop.md`; generation prompts are recorded in `docs/art/prompts/chapter-4-survey-station-and-rootwater.md`.

Verification is green: production build, 50 rules tests, all 11 Chapter 3 browser tests, all 14 Chapter 4 browser tests, a post-polish rerun of the affected Chapter 4 route test, and a 169-image production asset audit. Visible in-app-browser QA covered the full revised seam through Rootwater and its handoff to the existing detour approach.

### Next Best Step

Run a fuller owner playthrough of the revised Chapter 4, beginning at **The Westward Record** and continuing through the Briarhold reveal. Pay particular attention to the direct Lower Gate handoff, Tasmine's smithy flow, the helper-corrected 16-node descent, the live Waykeeper Station discovery, the Folded Map rationale and feedback, Rootwater Bridge, and the later construction detour. If that pacing is accepted, run the phone-width and uninterrupted Chapters 1–4 release-candidate gates.

## Previous Handoff — 2026-08-28

The owner Chapter 4 polish pass is implemented. Chapter 3's closing scene now continues directly to the Lower Gate, while existing Chapter 3-complete saves receive **Walk to the Lower Gate** as their active objective instead of a developer-facing “Begin Chapter 4 Graybox” button. Tasmine's smithy and the sealed Underway entrance are a real inspectable landmark at the lower-right edge of the Westroot map. The Lower Gate arrival uses a new smithy tableau; Tasmine has a dedicated portrait; closing her buy/sell shop returns to her dialogue and its Folded Map action.

The Folded Map now presents a short three-step workflow and labels its committing action **Check this route against the evidence** in a distinct emerald treatment. Once the true route is confirmed, the same map interface opens the Lower Gate and enters the Underway. The external Chapter 4 banner buttons are gone. The obsolete Old Keeper Road confirmation dialogue one step inside the Underway is also gone.

The posted detour, first listening hood, final listening hood, and Briar Relay Post approach now have illustrated scenes. The accepted detour scene blocks only the closed Old Keeper Road; the timber-braced construction route is completely open, matching the posted arrow. Both route choices use the same visual treatment. Listening Mile and Relay Approach node coordinates were retuned to follow the painted paving and lighting through their bends. The Royal Progress broadside uses a document-specific contained layout so the full sheet remains visible, and its prose no longer narrates visible clothing. Relay ledger copy now states that someone tipped a lamp over it during the fight to destroy the evidence and that the heavy cover smothered the flame.

Source masters and optimized runtime derivatives are integrated for all six new assets. Their complete prompt record is `docs/art/prompts/chapter-4-playtest-polish-scenes.md`; the implementation and verification record is `docs/playtest-notes/2026-08-28-chapter-4-owner-polish.md`.

Verification is green: production build, 50 rules tests, all 14 Chapter 4 browser tests, and the two affected Chapter 3 fixture/endpoint tests. A visible in-app-browser pass confirmed the Lower Gate placement, arrival tableau, Tasmine portrait, and smithy-close return. The playtest server remains available at `http://127.0.0.1:5173/`.

### Next Best Step

Run one owner playthrough from the Chapter 3 ending through the Chapter 4 Briarhold reveal using the corrected flow. If that pass signs off, Chapter 4 is at release-candidate closeout: run the deferred uninterrupted Chapters 1–4 gate and then begin Chapter 5's illustrated rescue slice. The captive porter remains optional.

## Previous Handoff — 2026-08-22

Chapter 4's approved item and enemy artwork is now integrated. Eight transparent item icons cover the Folded Map Scrap, Tasmine's five gatewright pieces, the Old Waykeeper Helm, and Lio's Courier Knot, with full PNG masters under `assets/reference/source-art/assets/icons/items/` and runtime icons under `assets/icons/items/`. Smoothed V02 Briar Relay Guard and Crown Whisperer portraits are live in battle cards, with source masters under `assets/reference/source-art/assets/portraits/enemies/` and optimized runtime WebPs under `assets/portraits/enemies/`. Emoji fallbacks remain intact.

The Folded Map's schematic terrain has been replaced by two geographically matched painted faces. The front is a newer Westroot survey and the reverse is an older road-crew correction field; both share the rootbound district, fitted-stone scale, and river placement. Generated art supplies material and geographic richness only. Exact Survey Shortcut fragments, the accepted west-half/south-three-quarter road-crew solution, bridge, ring, labels, fold clipping, reverse transforms, and trace feedback remain deterministic SVG overlays. The retired third-fold Lanternwell cache does not appear in either painting or interface. Source masters, runtime derivatives, prompts, and integration constraints are recorded in `docs/art/prompts/chapter-4-folded-map-faces.md`.

The roster-wide enemy art and combat cohesion pass is complete. All twelve live portraits were inspected together at the actual 4:3 battle-card crop; their exposed faces already meet the restrained rendering standard, so no gratuitous smoothing edits were made. Names, silhouettes, equipment, and environments remain approved without renames. The meaningful gap was mechanical: every one of the fifteen current-and-planned enemies now has at least one role-specific Guard, Shaken, or party-Guard-bypass effect, with custom battle-log narration and full two-intent rules coverage. Raw HP and damage dice remain unchanged. The full audit, average damage record, encounter complementarity, review sheet path, and Chapter 5 art constraints live in `docs/planning/enemy-cohesion-pass.md`.

Princess Elowen and the Briar Relay Post now have their approved visual identities. Elowen is a human heir in her early twenties who strongly resembles her Coraveni-born, Sunreach-heritage mother, with cool blue-green eyes inherited from her Hearthvale father. Her canonical traveling portrait keeps the practical scholar-princess clothing, removes the satchel and held map divider, relaxes one hand to her side, and balances a warmer expression with a subtly low, quietly authoritative viewpoint. Her separate official royal portrait places the same identity in an ornate sapphire fairy-tale gown on a palace-garden terrace.

The royal parents are now canonical and have approved portraits. Queen Isara of Coravene is fifty-three, Coraveni-born with Sunreach heritage, and chairs the Chamber of Compacts. She is tall, sculptural, very deep ebony-brown, dark amber-eyed, stunning, controlled, intensely attentive, and breathtakingly self-possessed; Elowen inherits a softened, lighter-skinned version of her sharper features and royal authority. Isara wears her entirely black curls in a compact sculptural updo. Her approved portrait uses a pearl-white sleeveless high-collared gown, saturated teal cape and lining, antique-gold wave-and-frond embroidery, shell clasps, compact gold-and-sea-glass earrings, a restrained pearl necklace, and a low viewpoint in a sunlit pale-stone Hearthvale chamber. King Edran is a sixty-three-year-old Hearthvale human with a broad build, formerly golden-blond hair now silver-gray, a groomed gray beard, and Elowen's clear blue-green eyes. His approved portrait seats him upright with relaxed hands in a restrained pale council chair, wearing formal navy, royal green, bright gold alder embroidery, and a narrow circlet before charter banners. He is patient, studious, responsible, kind, formally regal, and privately weary from filtered reports and difficult compromises.

The Royal Progress Notice derives a waist-up likeness from that formal portrait without carrying over the garden background. Its readable public copy identifies Elowen as heir apparent, announces her first independent Progress, invites route ledgers and petitions, and states that requests for records or temporary safety measures require a date, named witnesses, and the Public Progress Seal. The notice is wired into both first-read and repeat Broadside dialogues. Relay arrival and broadside prose now describe the sapphire royal portrait rather than the retired road-cloak/map concept.

The final Briar Relay Post map replaces the graybox SVG. The occupied station has a banked stove, shielded work lanterns, and desk candles that create localized amber pools while leaving cool root-bound gaps for the party lantern. The approved Progress Notice hangs on the upper-left wall with restrained briar defacement below Elowen's face and heading. The Relay's entrances, long bench, signal hardware, pigeonholes, record desk, route ledger, and open movement floor remain intact.

Approved full-resolution PNG masters live under `assets/reference/source-art/assets/`; optimized runtime WebPs live under `assets/maps/`, `assets/portraits/characters/`, and `assets/scenes/`. Earlier Elowen and Relay passes remain in their project concept folders. The optimization manifest records the complete Chapter 4 Underway map suite, Relay and Elowen assets, and the approved Isara and Edran portraits, preventing already-optimized WebPs from being mistaken for missing source masters on future runs.

The versioned portrait-finish pass is approved and integrated. Twenty-six new versioned source masters apply the Queen Isara and King Edran facial-rendering standard to every other approved character portrait, and their optimized WebPs are now the live dialogue, map-token, companion, and Elowen formal-portrait assets. The review sheet and paired before/after sheets remain under `assets/reference/concepts/portrait-smoothing/`; the exact scope, prompt direction, promotion map, and verification record are documented in `docs/art/portrait-smoothing-pass.md`. Edden's wet-eyed first attempt remains rejected; the dry-eyed V02 is live. Superseded source masters remain versioned in source art, and superseded runtime derivatives are archived under reference alternates. The 149-image production audit, TypeScript/Vite build, all 46 rules tests, and browser smoke test pass with the integrated set.

`Coravene` and `Coraveni` replace the retired working names `Selvara` and `Selvaran` throughout textual canon, planning notes, and art prompts. No gameplay state, save key, or runtime ID depends on the retired name. `great-survey-of-alderreach-v06.png` now completes the composition-preserving painted-label revision; V05 remains preserved as the pre-rename source. Queen Isara's portrait contains no text and needs no rename-specific visual edit.

The two required Relay evidence illustrations are now integrated. `relay-forged-authority-scene-v01.webp` appears when Mara compares Elowen's lawful public Progress with the hidden forged orders, and `briarhold-route-ledger-reveal-scene-v02.webp` appears for both the first and repeat Briarhold ledger readings. V02 replaces the rejected oversized clue-card lettering with five small handwritten transfer rows; Lio is an ordinary entry among the other prisoners, and Briarhold appears in the working destination column. The rejected V01 runtime is preserved under reference alternates. Full PNG masters live under source art and optimized runtime WebPs live under `assets/scenes/`. Both scenes use the stacked wide-dialogue treatment.

### Next Best Step

Start the next session with a fresh owner playtest of Chapter 4 from its opening through the Briar Relay Post. The playthrough should validate the painted Folded Map, route choice, Underway pacing, revised enemy roles, Relay encounters, and evidence handoff as one complete experience.

After resolving the owner playthrough notes, finish the Chapter 4 release-candidate milestone with uninterrupted Chapters 1-4 QA. The next new-art milestone is Chapter 5: establish Bracken Voss, the Thornseal Guard, and the Thornroot Sentry against the completed cohesion record before producing their portraits. The captive porter remains optional.

## Latest Handoff — 2026-08-20

The complete Chapter 4 Underway travel-art set is now integrated from the Lower Gate approach through the gate of the Briar Relay Post. The owner selected the Rootwork Continuity candidate, approved its unlit A2 revision, then approved `underway-approach-map-v03.webp` as the binding scale master. Every map now uses long cumulative road geometry, small paving and landmarks, massive/medium/fine woven-root hierarchy, and cool matte source art whose only perceived light comes from the runtime party lantern. The suite includes the revised `old-keeper-road-map-v02.webp` and `construction-detour-map-v03.webp`, the Blind Junction, three distinct Listening Mile hood maps, and the final Relay approach. Earlier production derivatives are preserved in reference alternates.

The owner completed and loved the full Chapter 4 graybox route through the Briar Relay Post, forged-authority evidence, Briarhold reveal, and Chapter 5 handoff. The expanded multi-map pacing is accepted. The tunnel journey remains split into an approach/fork map, one mutually exclusive route map (the Old Keeper Road or a construction detour), a convergence/ambush map, one map for each of the three Listening Mile hoods, and a final travel map before the Briar Relay Post. Every visual segment still advances with Right. The first map never shows the branches, and the unused route is never visible beside the chosen route. The construction detour is drawn as a nearly straight modern cut, while the Old Keeper Road bends sharply through the older stone.

The first Listening Mile hood no longer announces unseen later hoods or carries the long-past ambush. Its damaged-wheel sound establishes the acoustic rule. The next hood carries unidentified voices, a cough, a jammed shutter, and a hurried scrape against bronze. At the last hood, those travelers are already fading west; fresh bronze dust and shutter scores place the party where the earlier scratching occurred, and Mara finds Lio's knot pointing to the loose route-record plate. Inspecting it reveals Lio's settled message: “M—do not follow angry. Follow clever. Taking us west. Still me. — L”. “Us” implies at least one other prisoner while remaining only directional, since Lio cannot know his destination when he writes. Mara's response confirms the writing as Lio's, awards Lio's Courier Knot exactly once, and begins the final westbound approach without naming the destination or relay.

The route fork has meaningful exclusive discoveries. The Old Keeper Road contains an abandoned keeper cache with the unique Old Waykeeper Helm. The construction detour contains a live signal rig that reveals the later ambush and guarantees access to the prepared opening against that branch's larger convergence fight. Tasmine now mentions Princess Elowen's first independent Royal Progress during the Lower Gate ledger briefing, long before forgery is discovered. The Relay broadside later gives that familiar name a face and explains the public limits of her authority; the harder fight adds a Crown Whisperer; the captured order then reveals the cell forging her name to manufacture closures, disappearances, and delayed warnings; and the ledger reveals that Lio was transferred alive with four other prisoners to the previously unknown Briarhold Waystation.

All player-facing route numbers have been retired. **Old Keeper Road** remains a route name; “construction detour” is ordinary lowercase description rather than a proper name. Legacy numeric field and scene IDs remain internal solely to preserve existing saves and stable automation hooks.

The Folded Map remains the accepted opaque-sheet puzzle with 54 two-fold configurations, a persuasive false **Survey Shortcut**, and the evidence-backed Old Keeper Road solution. The Survey Shortcut is a misleading office revision, not the later physical construction detour. The owner also retired only the unrelated optional third-fold Lanternwell cache on 2026-08-20. The cache mark, third-fold result, reward copy, and Lanternwell Drop award are gone from the interface; the two-fold puzzle is otherwise preserved. Legacy fields remain readable solely for old-save compatibility.

The production asset audit, TypeScript/Vite build, and all 45 rules tests pass after the complete Underway art integration. The Chapter 4 browser batch passed 13 tests and exposed one stale assertion that still expected the retired approach SVG; after updating it to `underway-approach-map-v03.webp`, the focused failing test passed. Manual runtime checks confirm that the approved approach and revised Old Keeper Road align beneath the moving party lantern. The prior smoke test and rendered-shop check remain green. The main-bundle size warning remains report-only.

### Next Best Step

Run the batched build, Chapter 4 browser suite, and desktop lantern/alignment pass across the complete Underway art set. Correct any movement/road mismatches, then polish the remaining movement/dialogue seams. The Briar Relay Post interior is the next room-scale art task; phone and uninterrupted Chapters 1-4 release-candidate QA follow at the release milestone. The captive porter remains optional future content.

## Latest Handoff — 2026-08-10

Branch `codex/chapter-4-graybox-entry` now carries the revised Chapter 4 graybox through the Underway and Listening Mile. Bramwell and Noma walk the party to the Lower Gate and introduce Tasmine Rootbrace. Bramwell's tag check is a friendly route lookup, Noma connects Edden's bundle of drawings to Westroot's records, and both see the party off when the gate opens.

The party begins on the Old Keeper Road. Well inside the passage, a legitimate-looking closure board redirects travelers into the Construction Detour. The player chooses whether to trust the older corroborated map or present safety guidance; inspecting the board clarifies both risks without making either choice foolish. Both branches converge at a concealed blind-junction ambush. Choosing the Construction Detour adds a Seal-Forged Sentry. A hidden Instinct DC 16 check stays invisible on an ordinary miss; exceptional success reveals a physical signal cord and enemy marker, then allows a prepared first turn with 4 guard.

The Underway now uses local lantern visibility rather than permanently clearing exploration fog. The map is black outside a warm circle around the hero and the short connected passage immediately ahead and behind. Previously traveled tunnel falls back into darkness. The Listening Mile is three separate navigation posts with tunnel travel between them: the first catches the cleared shutter behind and boots ahead, the second catches the party's own fading steps plus a chain and inspection shutter farther west, and the third holds Lio's hurried blue courier knot and scratch pointing toward his written message.

Tasmine's smithy uses the full buy/sell interface but stocks a fresh regional catalog rather than Orin's cumulative inventory. Its five Westroot pieces are the optional 32-gold Gatewright Hookblade, 30-gold Gatewright Passage Pike, 34-gold Gatewright Counterweight Maul, 29-gold Ironroot Ribplate, and 23-gold Low-Arch Roothelm. Tasmine carries no cloak, charm, or general supplies, though she buys ordinary non-story inventory. Story evidence cannot be sold. Nothing auto-equips, no purchase gates the route, and durability remains absent.

The Folded Map now includes the recovered August 3 polish from remote commit `ba6a3dd`: a visible folding-table frame, reverse-face flap boundaries, stronger crease shadows, compact landed handles, a west-fold road gap completed by the south-fold bridge and road-crew ring, post-trace route overlays, and an optional north-fold pointer to the cache. The Old Keeper Road, Construction Detour, and road-crew terminology are authoritative. The Cargo Transfer Tag identifies the Lower Gate route, the Witness Stone rubbing authenticates the correction, and Edden's already-carried bundle supplies the fold instruction.

Chapter 4 player-facing dialogue received an editorial pass. Removed-prototype rebuttals were deleted from Tasmine, the concealed ambush, and every Listening Mile beat. The durable rule is recorded in `docs/planning/chapter-4-dark-underway-experience.md`: describe what the party observes and does; keep explanations of rejected implementations in development notes.

### Deferred Cross-Chapter Clarity Follow-up

At the beginning of Chapter 2, revise Edden's handoff so the party clearly receives a **bundle of route drawings**, not only one drawing of the three doors. The three-door sheet is the first page the party understands. Update the Chapter 2 briefing, Edden scene, inventory item name/description, and later references together in a separate reviewable copy slice.

### Next Best Step

**Start with the August 10 dark-tunnel conversation.** Read `docs/planning/chapter-4-dark-underway-experience.md`, then human-play from the Lower Gate through all three listening posts. Decide whether the lantern halo, junction visibility, and travel spacing feel tense but fair. Only after that review should work continue into Lio's message and Mara's immediate response.

## Previous Handoff — 2026-08-04

Branch `codex/chapter-4-graybox-entry` contains the first playable Chapter 4 critical-path slice. From the canonical Chapter 3-complete fixture, the Westroot completion banner now commits to Chapter 4, opens the Lower Gate sequence, requires a meeting with Stonekin gatewright Tasmine Rootbrace, offers the optional 32-gold Rare Gatewright Hookblade without auto-equipping it, and carries both purchase and decline paths through a Survey-case briefing into the accepted Folded Map.

The entry boundary is enforced by pure Chapter 4 helpers that verify required flags and carried evidence before setting `chapterFourStarted`. Stable scene and choice IDs cover the Lower Gate, Gatewright offer and purchase, Survey briefing, and map handoff. Quest objectives advance through the Gatewright and Folded Map to an explicit **Enter the Underway — Next Graybox Milestone** endpoint, while the optional Hookblade remains available as a side objective.

The manual desktop and 430px pass is recorded in `docs/playtest-notes/2026-08-04-chapter-4-graybox-entry.md`. It confirmed both weapon paths, keyboard map solving, review/Back behavior, phone layout, and endpoint clarity. The pass also fixed Enter/Space leaking from a Folded Map handle into Westroot Inspect, updated the chapter header after commitment, and made Folded Map results update the map overlay.

The full local gate passes: 133 production images audited, build green, 39 rules tests, 30 Chapter 1 tests, 31 Chapter 2 tests, 11 Chapter 3 tests, 6 Chapter 4 tests, and 1 smoke test. The existing report-only warning for the main bundle remaining above 500 KB is unchanged.

### Next Best Step

Build the Underway traversal and Listening Mile graybox from the decoded Folded Map endpoint. Decide map topology through that route, preserve the Construction Detour as pressure rather than a blocker, and converge both Listening Mile outcomes before Lio's message.

## Previous Handoff — 2026-08-02

Chapter 4 pre-production is now executable. `docs/story/chapter-4-vertical-slice-contract.md` owns the readable contract, while `src/story/chapter4.ts` and `src/game/chapter4.ts` own stable IDs, required/optional boundaries, Folded Map outcomes, validation, migration behavior, and the gatewright economy. The captive porter is optional; Rootbread is absent from prerequisites; gatewright access is required while the Hookblade purchase is optional.

The first Folded Map card matcher failed owner acceptance: clicking labeled boxes did not feel like folding, the Crown route was visually pre-condemned, and the cache answer was forced by elimination. The second cross-wing prototype improved the physical action but also failed: four binary flaps still made the answer too easy to exhaust, the transparent layers felt unlike paper, and the silhouette did not read as one map. The accepted third prototype now appears in-story at the Survey Station: one opaque rectangular sheet with distinct route and keeper faces. Each edge drags to quarter, half, or three-quarter landings, creating 54 two-edge configurations. West-half plus south-three-quarter reveals the Old Keeper Road; east-half plus north-half is the persuasive false Construction Detour; ordinary wrong folds are safe; and north-quarter becomes an optional third cache fold after the true route is recorded.

`verify:fast`, `verify:chapter4`, and `verify:full` remain available; Chapter 4 has its own browser suite and CI step. The replacement preserves fail-forward pressure, a one-time Lanternwell Drop, review state, stack-aware Back behavior, keyboard access, and phone layout. It remains lazy-loaded outside the initial bundle. The owner accepted the rectangular-sheet interaction direction on 2026-08-02. The acceptance follow-up adds large outcome-specific trace stamps and makes the persuasive straight Construction Detour easier to discover through matching edge marks and clue copy.

The interaction-direction gate is closed. Begin the Chapter 4 graybox critical path from the executable contract, preserving the accepted Folded Map behavior. Final Folded Map art should still wait until the surrounding route confirms its presentation needs.

### Previous Chapter 3 Closeout

Chapter 3 was integrated from `codex/chapter-3-vertical-slice` into `main` and marked `chapter-3-rc.2`. (`rc.1` exposed a stale cross-platform optional-dependency lock before the CI test steps; `rc.2` includes the repaired lockfile.) It received owner human-playthrough signoff and is closed as a release candidate. No remaining Chapter 3 finding is a blocker. The uninterrupted Chapters 1–3 human session was not run and is explicitly deferred to the Chapter 4 release-candidate cycle.

`public/saves/chapter-3-complete.json` is the canonical Chapter 4-ready fixture and has a title-screen review entry. Its story state canonically completes the Rootbread Promise, awards the wearable Rare Rootbread Charm, and leaves it owned but not auto-equipped. The charm grants +2 Heart, +1 Will, and Rootbread Respite; that skill heals more, grants more guard, and cools down faster than the Lantern Pin's Roadwarden's Resolve.

`src/game/chapter4Readiness.ts` makes the next-chapter boundary executable. It accepts both the canonical fixture and a copy with every Rootbread flag and reward removed, so later critical paths cannot depend on this optional side thread. Optional recognition or bonuses remain allowed.

Chapter 3 is now included in GitHub Actions. The Chapter 4 executable contract must also provide a Westroot smith/gatewright or equivalent early new-weapon path before the Underway, avoiding a forced return to Hearthhollow without introducing a durability system.

The full local release gate passes: 133 production images audited, build green, 34 rules tests, 30 Chapter 1 tests, 31 Chapter 2 tests, 11 Chapter 3 tests, and 1 smoke test.

### Next Best Step

Build the Chapter 4 graybox critical path from the accepted Folded Map direction and existing executable contract before commissioning final interaction art.

## Project Summary

**Liam’s Game** is a storybook fantasy adventure prototype built in React/TypeScript. Chapter 1 is currently playable as a single-file prototype.

The game’s first chapter is titled:

> **Chapter 1: The Road That Lied**

The player begins in Hearthhollow, follows trouble onto Lantern Road, brings evidence to Bramblecross, investigates the old Root Cellar, discovers the Briar Crown mark, and receives the next lead: Westroot.

## Current Source Files

The repo currently includes:

```text
docs/
  story/chapter-1-story-script.md
  planning/repository-plan.md
  art/art-direction.md

liams_game_prototype.jsx
```

The immediate goal is to turn this into a runnable Vite + React + TypeScript project while preserving the working prototype.

## Codex Instructions

Please read these first:

1. `docs/planning/repository-plan.md`
2. `docs/story/chapter-1-story-script.md`
3. `docs/art/art-direction.md`
4. `docs/art/prompts/chapter-1-environments.md`
5. `docs/art/prompts/chapter-1-characters.md`
6. `docs/art/asset-manifest.md`
7. `docs/planning/refactor-roadmap.md`

## First Task

Create the initial Vite React TypeScript repo structure.

Important constraints:

1. Preserve the current working prototype first.
2. Do not rewrite major game systems yet.
3. Do not split the prototype into many components yet.
4. Create a runnable app from `liams_game_prototype.jsx`.
5. Convert only what is needed to make it run cleanly as `src/App.tsx`.
6. Keep behavior identical unless a change is required by TypeScript/build constraints.
7. Use the repo plan as the destination architecture, not as a mandate to refactor everything immediately.

## Files to Create

```text
README.md
package.json
index.html
src/
  main.tsx
  App.tsx
  styles.css
assets/
  concept/
    key-art/
    environments/
    characters/
  maps/
  portraits/
  icons/
docs/
  prompts/
  playtest-notes/
```

## Suggested Initial package.json

```json
{
  "name": "liams-game",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "@vitejs/plugin-react": "latest",
    "vite": "latest",
    "typescript": "latest",
    "react": "latest",
    "react-dom": "latest",
    "lucide-react": "latest",
    "framer-motion": "latest"
  },
  "devDependencies": {}
}
```

## Success Criteria for First Pass

The first repo pass is successful when:

- `npm install` completes
- `npm run dev` starts the app
- `npm run build` completes or reveals only clear TypeScript migration issues
- Chapter 1 prototype remains playable
- no major gameplay logic has been intentionally changed
- README explains how to run the app

## Refactor Warning

Do not do large architecture work in the first pass. The first commit should be a safe, working baseline.

Refactor later in this order:

1. data extraction
2. utility extraction
3. component extraction
4. tests
5. art integration

## Current Design Principle

The game should feel like opening a hand-painted storybook where the map is playable.

Mechanically, keep tile/grid movement for now. Visually, the future goal is painted map backgrounds with invisible grid movement and UI markers layered over the art.

## Current Handoff - Painted Map Pass

Last updated: 2026-05-10

Branch: merged into `main`

### What Changed

- Replaced the visible tile-button map board with a painted map stage in `src/components/MapStage.tsx`.
- Added reusable visual map projection config in `src/data/mapVisuals.ts`.
- Kept tile-based gameplay logic intact: movement, blocked cells, inspect prompts, doors, encounters, story flags, and keyboard/on-screen controls still use the existing grid rules.
- Tuned Hearthhollow, Lantern Road, Bramblecross, and Old Root Cellar tile layouts so movement follows the painted artwork more naturally.
- Added Dev Tools map debug mode. It is off during normal play and shows node centers, labels, states, and nav bounds when enabled.
- Added portrait-backed NPC map tokens where portraits exist, with emoji fallbacks preserved.
- Added fog-of-war exploration on wilderness/road/dungeon maps. Town and village maps stay visible because Liam can read civic spaces at a glance.
- Adjusted Bramblecross Inn companion portrait crops slightly downward.
- Updated the smoke test to assert the painted map stage, hidden old grid, hero movement, save/load controls, Dev Tools, and built-in QA checks.
- Wired the cleaned Hearthhollow and Lantern Road map exports into production (`hearthhollow-gameplay-map-v04.png` and `lantern-road-gameplay-map-v02.png`).
- Tuned the Old Root Cellar visual projection in `src/data/mapVisuals.ts` with Root Cellar-only node anchors so the hidden grid follows the painted corridors more closely. Bramblecross keeps the regular grid and uses blocked town tiles for roofs/fenced lots.
- Strengthened fog-of-war in `src/components/MapStage.tsx` so unexplored map areas are fully hidden instead of faintly visible through a dark overlay.

### Verification Run

Use these commands after pulling this branch on another machine:

```bash
npm install
npm run build
npm run test:rules
npm run playtest:smoke
```

Latest local verification:

- `npm.cmd run build` passed.
- `npm.cmd run test:rules` passed.
- `npm.cmd run playtest:smoke` passed.
- Manual Playwright visual checks were run for Lantern Road, Bramblecross, Old Root Cellar, and the Bramblecross Inn portrait cards.
- 2026-05-10 Root Cellar alignment pass was checked with debug and normal Playwright screenshots after tuning map-specific node anchors.
- 2026-05-10 stronger fog-of-war pass was checked with a normal Playwright screenshot before commit.

### Known Follow-Ups

- Continue checking map alignment with Dev Tools > Show Map Debug after any map art replacement. For grid-readable maps, prefer tile ownership/blocking changes before custom point overrides; reserve `pointOverrides` for organic layouts like Root Cellar.
- Bramblecross should remain a regular Manhattan town grid unless new art forces a projection change. Prefer tile-level blocking for buildings/fenced lots before adding custom graph navigation.
- The current hero map token uses `HeroArtwork`; if artwork is missing, it falls back to a single neutral avatar marker.
- If a future session needs a GitHub PR, install and authenticate GitHub CLI with `gh auth login`. This machine can push with `git`, but `gh` is not currently installed.

## Current Handoff - Root Cellar Navigation Graph Pass

Last updated: 2026-05-11

Branch: `main`

### What Changed

- Root Cellar movement now renders as a walkable-only navigation graph instead of showing every grid coordinate in debug.
- Black-space filler nodes were removed from the visible/debug movement layer. The northeast void and lower-right dead space no longer present as usable route options.
- Root Cellar graph nodes are smaller and hand-placed with `pointOverrides` in `src/data/mapVisuals.ts`.
- Root Cellar fog reveal now follows graph distance instead of square grid radius, so disconnected rooms do not light up just because they are physically nearby.
- Added lower central support nodes so the cache, fungus, skulk, and Warden approaches line up more naturally with the painted floor.
- Strengthened fog on Lantern Road and Bramblecross slightly, and strengthened Root Cellar fog much more aggressively.
- Added `docs/playtest-notes/root-cellar-navigation-graph.md` as the working guide for future dungeon node tuning.

### Latest Verification

```bash
npm run build
npm run test:rules
npm run playtest:smoke
```

All three passed locally after this pass. Manual browser visual checks also confirmed 49 visible Root Cellar debug nodes, 0 blocked debug nodes, strong graph-aware fog at the cellar entrance, and a keyboard route to the Warden. The known Warden route is documented in `docs/playtest-notes/root-cellar-navigation-graph.md`.

## Current Handoff - Lantern Road and Bramblecross Alignment

Last updated: 2026-05-11

Branch: `main`

### What Changed

- Kept Lantern Road on grid-centered movement and moved landmark ownership to better matching cells: milestone `7,1`, cart `11,2`, road cache `11,4`, ambush `7,7`, pond `2,6`, Hearthhollow entrance `0,7`, and Bramblecross road `11,7`.
- Marked Hearthhollow and Bramblecross as `revealAll` maps in `src/data/mapVisuals.ts`; fog-of-war now remains for Lantern Road and Root Cellar.
- Kept Bramblecross on the regular tile grid and replaced building/fenced-yard filler cells with blocked `fenced_yard` tiles.
- Reopened the Bramblecross lower-center north/south road at tile `6,7` so the town still reads as a Manhattan street grid from the gate.
- Opened Hearthhollow tile `2,6` for movement.
- Added rules coverage for town reveal behavior, Lantern Road grid ownership, and Bramblecross blocked-yard preservation.

### Latest Verification

Run the standard checks:

```bash
npm run build
npm run test:rules
npm run playtest:smoke
```

Latest local verification passed after this pass: TypeScript no-emit check, Vite build, rules tests, smoke test, and Playwright visual captures of Lantern Road, Hearthhollow, and Bramblecross debug maps. Normal-mode fog check confirmed Hearthhollow and Bramblecross have no fog layer, while Lantern Road and Old Root Cellar still do.

## Current Handoff - Hearthhollow Polish

Last updated: 2026-05-11

Branch: `main`

### What Changed

- Moved Nella the Baker off the hero start tile at `2,4`; she now uses Hearthhollow tile `5,2`.
- Changed Hearthhollow tile `6,4` into a `well` landmark. Historical note: this was originally blocked, but the 2026-07-09 playtest polish pass made it walkable and hidden-token.
- Added a small well interaction in `src/App.tsx`; it now fires as a one-time walk-on discovery instead of a blocked-tile bump.
- Added QA/smoke coverage so future map edits preserve the Nella/start/well placement.

### Latest Verification

- `npm run build` passed.
- `npm run test:rules` passed.
- `npm run playtest:smoke` passed.
- Manual browser check at the time confirmed the hero starts on Grass and Nella is separate. The well behavior has since been superseded by the one-time walk-on discovery pass.

## Current Handoff - Root Cellar Annotation Follow-Up

Last updated: 2026-05-11

Branch: `main`

### What Changed

- Applied the second annotated Root Cellar pass: removed the red-marked off-path nodes in the mural room, central mushroom/rock edge, and Warden approach.
- Nudged the blue-marked nodes in `src/data/mapVisuals.ts` so the visible graph sits tighter on painted stone paths.
- Added a few green-marked support nodes at the central vertical path, lower central path, and post-Warden/door edge.
- Updated the no-dialog Warden route in `tests/smoke.spec.ts` and `docs/playtest-notes/root-cellar-navigation-graph.md`.

### Latest Verification

```bash
npm run build
npm run test:rules
npm run playtest:smoke
```

All three passed locally after this pass. Manual browser visual QA confirmed 44 visible Root Cellar debug nodes, 0 blocked debug nodes, and the revised keyboard route reaches the Briar Knot Warden.

## Current Handoff - Hearthhollow Placement Follow-Up

Last updated: 2026-05-11

Branch: `main`

### What Changed

- Moved the Hearthhollow home door from `2,3` to `3,2`.
- Moved the potion hut door from `2,6` to `1,6`.
- Moved the old supply chest from `11,5` to `11,6`.
- Made Hearthhollow `10,5` and `11,5` unpassable.
- Made all Hearthhollow `y=9` tiles unpassable except the gate at `6,9`.
- Updated QA and rules coverage for these exact placements.

### Latest Verification

```bash
npm run build
npm run test:rules
npm run playtest:smoke
```

All three passed locally after this pass. Manual browser QA confirmed the new home door, potion door, chest, south gate, and blocked south-row grass placements.

## Current Handoff - Root Cellar Movement Refinements

Last updated: 2026-05-14

Branch: `main`

Code commit: `5ea4a4f` (`further root cellar movement refinements`)

### What Changed

- Refined the Old Root Cellar navigation graph and point overrides from the latest annotated map pass.
- Removed movement between `2,5` and `2,6`; later removed movement between `1,6` and `2,6` too. Cellar node `2,6` is now only reachable from `2,7`.
- Removed graph nodes `2,8` and `10,5`.
- Added a top-right empty-room exploration spur at `7,1`/`8,1`.
- Added an extra lower-right support node at `8,5` between `8,6` and `9,6`.
- Tuned several node positions, including `1,5`, `1,6`, `1,7`, `2,1`, `2,5`, `2,6`, `3,2`, `4,1`, `4,5`, and `8,6`.
- Locked the sealed door at `10,4` until the Briar Knot Warden is defeated, so players cannot back away from the Warden and slip around to the door.
- Warden fallback now moves the player back to `9,5`.
- Rustroot Skulk fallback now returns the player to the previous node that triggered the encounter.
- Updated `tests/smoke.spec.ts` for the revised Warden route and Root Sigil stopover.
- Updated `docs/playtest-notes/root-cellar-navigation-graph.md` with the latest route and editing constraints.

### Latest Verification

```bash
npm run build
npm run test:rules
npm run playtest:smoke
```

All three passed locally on 2026-05-14 before the handoff documentation commit. Browser sanity checks confirmed that moving right from `1,6` no longer enters `2,6`, and backing away from the Rustroot Skulk returns to the prior node.

### Handoff Rule

For machine switching, finish each meaningful work session by:

1. Updating this handoff section or adding a dated note.
2. Running the relevant checks.
3. Committing the scoped changes.
4. Pushing the current branch to GitHub.
5. Mentioning the branch name and latest commit in the final Codex response.

## Current Handoff - Chapter 1 Story Sync and Story Module

Last updated: 2026-05-15

Branch: `main`

### What Changed

- Added `src/story/chapter1.ts` as the first story-facing content module for Chapter 1.
- Moved the richer Courier Satchel reward text into the story module and wired `src/data/battleRewards.ts` to use it.
- Wired the richer sealed-door, Briar Crown, report-back, Hollis/Edden, Westroot, and closing narration beats from the story script into `src/App.tsx`.
- Added the third Chapter 1 closing choice: "The Briar Crown won't get to bury this."
- Added sparse companion reactions for the case wall, Briar Crown, sealed door, and report-back beats, sourced from the story module.
- Appended the case-wall companion reaction through the Watchhouse evidence board flow in `src/components/modals.tsx`.
- Added rules coverage so key story-script beats remain wired into game data.

### Latest Verification

```bash
npm.cmd run build
npm.cmd run test:rules
npm.cmd run playtest:smoke
git diff --check
```

All checks passed locally. `npm run build` was blocked by the Windows PowerShell execution policy for `npm.ps1`, so `npm.cmd` was used instead.

## Current Handoff - m_standard Slot Masks

Last updated: 2026-05-15

Branch: `main`

### What Changed

- Added `scripts/generate_m_standard_masks.mjs`, a deterministic vector/SVG-based mask generator using Playwright rendering.
- Generated reusable 1024x1536 transparent PNG masks in `assets/reference/paper-doll/characters/hero/masks/m_standard/`.
- Generated:
  - `mask_torso.png`
  - `mask_cloak_back.png`
  - `mask_cloak_front.png`
  - `mask_boots.png`
  - `mask_head.png`
  - `mask_trinket.png`
  - `guide_mainhand_anchor.png`
  - `guide_offhand_anchor.png`
  - `manifest.json`
  - `proof_sheet.png`
  - `README.md`
- Manifest includes source rig, m_standard anchors, handedness, stacking order, mask coordinates, guide coordinates, and output file list.
- README documents slot purpose, hand direction, regeneration command, and stacking order.

### Latest Verification

```bash
node scripts\generate_m_standard_masks.mjs
node -e "<PNG header/alpha verification script>"
```

All generated PNGs verified as 1024x1536 with an alpha channel. The six masks and two guide PNGs include transparent pixels and opaque mask/marker pixels. The proof sheet was visually inspected.

## Current Handoff - m_standard Mask Refinement and Proof Prompts

Last updated: 2026-05-15

Branch: `main`

### What Changed

- Refined the generated `m_standard` mask paths from rough polygon-like regions into smoother editable SVG paths.
- Tightened the boots mask after review showed one boot/foot alignment was not adequately covered and the lower mask shape had too much empty area.
- Added `proof_sheet_by_slot.png` for a larger per-slot review sheet.
- Added full-size single-slot proof overlays:
  - `proof_torso.png`
  - `proof_cloak_back.png`
  - `proof_cloak_front.png`
  - `proof_boots.png`
  - `proof_head.png`
  - `proof_trinket.png`
  - `proof_mainhand_anchor.png`
  - `proof_offhand_anchor.png`
- Updated the mask README to explain the full-size proof overlays and the special review behavior for the behind-body `cloak_back` slot.
- Added `docs/art/player-character/liams-game-paper-doll-proof-set-prompts.md` with ChatGPT-facing art generation directions for the first paper-doll proof equipment set.

### Latest Verification

```bash
node scripts\generate_m_standard_masks.mjs
node -e "<PNG header/alpha verification script>"
```

All generated PNGs verified with expected dimensions and alpha channels. `proof_boots.png`, `proof_torso.png`, and `proof_sheet_by_slot.png` were visually inspected after the refinement pass.

## Current Handoff - m_standard Equipment Proof Loop

Last updated: 2026-05-16

Branch: `main`

### What Changed

- Added `assets/reference/paper-doll/characters/hero/equipment/m_standard/proof_set/` for generated paper-doll proof equipment assets.
- Tested the first three generated equipment assets: boots, Briarweave Vest, and Old Hatchet.
- Confirmed the original three generated assets were not usable as overlays because they were standalone object art and/or had fully opaque fake checkerboard backgrounds.
- Iterated on Village Boots through multiple ChatGPT exports (`v2` through `v5`), then used Paint.NET-cleaned `v6` as the first technically valid transparent overlay.
- Generated QA overlays for boot attempts against `rig_reference_m_standard.png`.
- Produced deterministic split/scale/nudge variants (`fit_*`) and rotation-aware variants (`rotfit_*`) from the cleaned boot asset.
- Marked the best current boot proof as a rotation candidate, not a final accepted production asset:
  - `equip_boots_village_boots_m_standard_ROTATION_CANDIDATE.png`
  - `qa_equip_boots_village_boots_m_standard_ROTATION_CANDIDATE_overlay.png`
- Added `assets/reference/paper-doll/characters/hero/equipment/m_standard/proof_set/README.md` to explain the boot version history and the premature `ACCEPTED` filename.
- Added `docs/art/player-character/liams-game-paper-doll-equipment-pipeline-notes.md` to capture the process lesson: AI is useful for painting source art, but fitting should be manual or deterministic.

### Latest Verification

```bash
node scripts\generate_m_standard_masks.mjs
node -e "<PNG header/alpha verification script>"
git diff --check
```

The boot rotation candidate was visually inspected against the base rig. It is suitable as proof-of-pipeline evidence, but it is not final production equipment art.

## Current Handoff - Artwork/UI Pivot to Custom Item Icons

Last updated: 2026-06-28

Branch: `main`

### Decision

- Abandoned the paper-doll equipment overlay path as the active production direction.
- Keep the paper-doll files in `assets/reference/paper-doll/characters/hero/` as proof/reference material only.
- Use custom painted object art for item icons instead of stock-looking icons or rig-fitted gear overlays.
- Keep emoji fallbacks anywhere item, portrait, map-token, or enemy art is missing.

### Current Art Model

- Painted maps remain the primary exploration art layer.
- Half-body portraits remain the primary dialogue/companion art layer.
- Item art should live in `assets/icons/items/` once production-ready.
- Item artwork wiring should go through `src/data/itemArtwork.ts`.
- The item UI should render custom artwork when present and fall back to each item's existing emoji.

### Useful References

- `docs/art/item-icons/liams-game-custom-item-icon-plan.md`
- `docs/art/asset-manifest.md`
- `docs/art/art-direction.md`

### Proof Asset Evaluation

- `equip_mainhand_old_hatchet.png` and `equip_torso_briarweave_vest_m_standard.png` have strong custom painted object art, but are RGB with fake checkerboard backgrounds. Treat as source references, not production UI assets.
- `equip_boots_village_boots_m_standard_ROTATION_CANDIDATE.png` has alpha, but it is composed as a paper-doll overlay canvas with too much blank area. Treat as source/reference unless recropped or regenerated as an icon.

## Current Handoff - Chapters 2-5 Roadmap Foundation

Last updated: 2026-06-30

Branch: `codex/roadmap-foundation-ch2-5`

### What Changed

- Updated `agents.md` with the required thread-start repo sync ritual. Remote `origin/main` should be treated as the source of truth unless the user says otherwise.
- Updated README and refactor roadmap to reflect the current state: Chapter 1 is playable, Chapter 2 is already underway, and the long-term target is a fully illustrated playable prototype through Chapter 5.
- Added chapter progress scaffolding in `src/game/chapterProgress.ts` for Chapters 1-5.
- Added non-combat guest NPC scaffolding in `src/game/guestNpcs.ts`; Mara is explicitly present in story/map flow but excluded from combat and damage systems.
- Added implementation-facing story plan metadata for Chapters 2-5 in `src/story/chapters2to5.ts`.
- Added full-scope art backlog metadata in `src/data/artworkPlan.ts`, including 16 hero race/gender variants, future maps, portraits, enemies, item icons, and symbol/UI sheets.
- Added future Chapter 3-5 story item IDs to `src/data/items.ts` with emoji fallbacks.
- Added future Chapter 4-5 enemy IDs and encounters to `src/data/enemies.ts` with emoji fallbacks.
- Wired current Chapter 2 completion moments to stable flags including `lioAlivePastGate`, `eddensDrawingValidated`, `briarCrownWatchingWestroot`, `roadwatcherPrepared`, and `roadwatcherDefeated`. `roadwatcherEncounterAvoided` is legacy/default state, not the desired clean-solve reward.
- Added rules coverage for chapter progress, Mara guest behavior, story plan coverage, art backlog scope, future item/enemy IDs, and Roadwatcher reward flags.

### Next Recommended Slice

Complete the Chapter 2 playable path before starting Chapter 3 code:

1. Extract the current Chapter 2 dialogue text from `src/App.tsx` into a story module.
2. Generate or add the painted Westroot Trail map, then tune `src/data/mapVisuals.ts`.
3. Add Playwright coverage for Chapter 2 clean and messy Three-Sign Hollow outcomes.
4. Add visual QA screenshots for the Westroot Trail map with debug on and off.

### Verification To Run

```bash
npm.cmd run build
npm.cmd run test:rules
npm.cmd run playtest:smoke
git diff --check
```

### Build Size Note

`npm.cmd run build` is currently green, but the asset list already includes multiple 1-3.5 MB PNG files. Before the full Chapter 2-5 art push, add export/compression guidelines and review any new painted maps, portraits, and item icons for dimensions and file size before registering them.

## Current Handoff - Chapter 2 Completion Pass

Last updated: 2026-07-02

Branch: `codex/chapter-2-completion`

### What Changed

- Added `src/story/chapter2.ts` as the Chapter 2 puzzle/story contract module, including the old road phrase, Lio gate mark, required end flags, supporting clue flags, mistake flags, and clean/standard/hard Roadwatcher outcome helpers.
- Added the saved Westroot Trail map art prompt at `docs/art/prompts/chapter-2-westroot-trail-map.md`.
- Promoted `assets/maps/westroot-trail-map-v04.png` as the active painted Westroot Trail gameplay map. `v01`, `v02`, and `v03` are preserved as alternate candidates.
- Wired the Westroot Trail map background in `src/data/maps.ts`, marked it available in `src/data/artworkPlan.ts`, and tuned the first `src/data/mapVisuals.ts` projection pass for the painted landmarks.
- Expanded the Three-Sign Hollow flow in `src/App.tsx`: Mara can receive a non-combat puzzle job, the active companion can comment on the hollow, Crown/Lantern sign choices now write stable clue/mistake flags, and the No-Handle Stone uses the shared Chapter 2 outcome helper.
- Clean No-Handle solve should prepare the standard Roadwatcher battle and grant better context/rewards. Messy solves summon harder Roadwatcher pressure and open the gate after the Roadwatcher battle resolves.
- Threshold search now grants the No-Handle Token; Roadwatcher victory grants Pine-Pitch Wax and the witness clue.
- Added `npm.cmd run playtest:chapter2` with browser coverage for clean and messy Chapter 2 No-Handle outcomes plus visual assertions that the painted Westroot map and hero token render.
- Expanded rules coverage for Chapter 2 puzzle outcomes, map prompt registration, required end flags, map art wiring, and the no-Princess-Elowen-in-Chapter-2 boundary.
- Fixed a Chapter 2 briefing dead-end where choosing "I should talk to Edden." from Edden's Drawing before the briefing flag was set only raised the pre-briefing toast and left the same modal open.
- Added Playwright regression coverage for that exact Bramblecross briefing path; it now verifies the button opens Edden's Recovery Room and exposes the drawing pickup choice.
- Redesigned the No-Handle Stone puzzle around the door-first repair loop: the door now frames the problem with "let the road behind you speak true," then requires concrete repairs instead of an accidental clue count.
- The opening requirements are now: break false road orders, restore true Lantern guidance, confirm Lio's real hook-tailed mark through Mara/Shelter Nook, and align Edden's drawing with the hollow.
- Shelter Nook, false notice, Crown Sign, Lantern Sign, and First Westroot Gate now keep local menus open after useful actions so players can naturally select multiple options in one visit.
- Spent Chapter 2 trail nodes now skip movement-triggered repeat popups where appropriate while remaining available through manual Inspect.

### Verification Run

```bash
npm.cmd run build
npm.cmd run test:rules
npm.cmd run playtest:chapter2
npm.cmd run playtest:smoke
git diff --check
```

Latest local results:

- `npm.cmd run build` passed. The selected `westroot-trail-map-v04` production export is about 3.37 MB in the Vite output.
- `npm.cmd run test:rules` passed: 11 tests.
- `npm.cmd run playtest:chapter2` passed: 5 tests.
- `npm.cmd run playtest:smoke` passed: 1 test.
- `git diff --check` passed with only normal Windows CRLF warnings.

### Next Recommended Slice

Next Chapter 2 pass should continue the puzzle redesign before map alignment:

1. Rework Three-Sign Hollow into a freer three-door interaction hub. Let the player inspect and try the Crown, Lantern, and No-Handle doors/signs individually.
2. Remove explicit checklist-style solving from the door and quest copy. The No-Handle Door should imply the need to clear falsehoods through inscription/description, not tell the player exactly which tasks remain.
3. Add "ask Mara" and "ask companion" options at the doors. Mara should notice Lio's tiny mark at the No-Handle Door only when asked or brought into that moment, making her knowledge feel earned and personal.
4. Treat Roadwatcher combat as desirable adventure content, not a punishment for a messy solve. Better solving can change the encounter setup, enemy mix, rewards, or Mara's safety, but should not simply skip the battle.
5. Keep a future false-door mini-dungeon in mind. For the next small pass, a short false passage or combat-forward branch is enough; a full second Chapter 2 dungeon can come later.
6. After that interaction model settles, take the detailed Westroot Trail node-alignment pass and consider graph-driven movement instead of the current rectangular grid.

## Current Handoff - Chapter 2 Three-Door Puzzle Pass

Last updated: 2026-07-02

Branch: `codex/chapter-2-completion`

### What Changed

- Reworked Three-Sign Hollow into a three-door interaction hub: Crown Door, Lantern Door, and No-Handle Door now each have their own local door/sign surface.
- Added a short false Crown Door passage branch that marks the straight official-looking route as a lure and records the existing messy-solve flags.
- Removed explicit checklist-style solving from the No-Handle Door text and Chapter 2 quest copy. The shared puzzle contract still tracks requirements, but player-facing copy now gives inscription/description feedback instead of listing tasks.
- Added door-level "ask Mara" and "ask companion" reads. Mara now confirms the No-Handle Door's tiny Lio mark only after the player asks her about that scratch and has found Lio's shelter/practice mark.
- Changed the clean No-Handle solve so it prepares the standard Roadwatcher battle instead of skipping combat. Messy solves still escalate to the hard Roadwatcher encounter.
- Moved Roadwatcher evidence and Pine-Pitch Wax payoff onto Roadwatcher battle victory rewards.
- Added stable flags for the new door interactions and prepared fight state, including `maraAskedNoHandleMark`, `roadwatcherPrepared`, and `maraProtectedAtHollow`.
- Updated built-in QA, rules coverage, and Chapter 2 Playwright coverage for the three-door hub, non-checklist door copy, clean prepared Roadwatcher fight, and messy hard Roadwatcher pressure.

### Verification Run

```bash
npm.cmd run build
npm.cmd run test:rules
npm.cmd run playtest:chapter2
npm.cmd run playtest:smoke
git diff --check
```

Latest local results:

- `npm.cmd run build` passed. Vite still reports the selected `westroot-trail-map-v04` production export at about 3.37 MB.
- `npm.cmd run test:rules` passed: 11 tests.
- `npm.cmd run playtest:chapter2` passed: 6 tests.
- `npm.cmd run playtest:smoke` passed: 1 test.
- `git diff --check` passed with normal Windows LF-to-CRLF warnings only.

### Next Recommended Slice

After this puzzle model pass, the preferred next design slice is the Crown Door dungeon expansion, followed by the detailed Westroot Trail node-alignment pass:

1. Expand the Crown Door from a short false branch into a compact Roadwatcher den where false signs, copied wax, witness lists, and thorn-collar supplies are found.
2. Make Roadwatcher victory provide the clue/key-mark that turns the Crown Door into an explorable dungeon.
3. Let clearing the Crown Door dungeon remove the final false command from the road, making the No-Handle Door's truth requirement feel earned.
4. Keep the dungeon compact: roughly 5-7 rooms, one or two small encounters, and strong evidence/reward beats rather than a full second chapter.
5. After that design lands, check the painted Westroot Trail map with Dev Tools map debug on and off.
6. Tune `src/data/mapVisuals.ts` node placement around the three-door hollow, shelter nook, false notice, Roadwatcher node, Crown Door dungeon entry, and First Westroot Gate.
7. Consider graph-driven movement for Westroot Trail if the rectangular grid cannot follow the painted road cleanly.

## Current Handoff - Chapter 2 Crown Door Den Pass

Last updated: 2026-07-04

Branch: `codex/chapter-2-completion`

### What Changed

- Expanded the Crown Door into a playable compact dungeon map, the Crown Door Den, now using `assets/maps/crown-door-den-map-v01.png`.
- Made Roadwatcher victory grant the Split Crown Slat, which acts as the story key for opening the Crown Door.
- Updated the standard Roadwatcher fight to include a Thorn-Collared Hound, keeping combat as adventure payoff rather than a failure-only branch. The hard version still escalates with the False Sign Scratcher.
- Added Crown Door Den rooms for copied wax, false sign slats, a witness ledger, thorn-collar supplies, a den guard encounter, and the final false map.
- Added den rewards and evidence items: Split Crown Slat, Briar Signmaker's Ledger, and Cleaned Lantern Mark.
- Changed the No-Handle Door so the prepared Roadwatcher fight is not the final unlock by itself. The door now waits until the Crown Door Den's false map is cleared.
- Updated Chapter 2 quest, story-plan, item, map, enemy, battle reward, and art backlog data for the Crown Door Den flow.
- Added shared dialogue scene-image support and wired `assets/scenes/three-doors-threshold-v01.png` into the Three-Door Threshold overview dialog.
- Expanded Chapter 2 Playwright coverage and rules tests for the key, dungeon entry, false map clearing, den-gated No-Handle Door, and updated Roadwatcher enemy mix.

### Verification Run

```bash
npm.cmd run build
npm.cmd run test:rules
npm.cmd run playtest:chapter2
npm.cmd run playtest:smoke
git diff --check
```

Latest local results:

- `npm.cmd run build` passed.
- `npm.cmd run test:rules` passed: 13 tests.
- `npm.cmd run playtest:chapter2` passed: 16 tests.
- `npm.cmd run playtest:smoke` passed: 1 test.
- `git diff --check` passed with normal Windows LF-to-CRLF warnings only.

### Next Recommended Slice

The Crown Door Den is now playable; the next Chapter 2 pass should be visual and script polish:

1. Human playtest the expanded Chapter 2 again from Bramblecross briefing through the Crown Door Den and First Westroot Gate. Automated coverage is green, but the new pacing, repeated dialogue, and den evidence beats need a fresh human read.
2. Check Westroot Trail and Crown Door Den with Dev Tools map debug on and off.
3. Tune `src/data/mapVisuals.ts` node placement around Three-Sign Hollow, the Crown Door entry, den rooms, Roadwatcher bend, and First Westroot Gate.
4. Consider close-up painted scene images for the individual Crown, Lantern, and No-Handle Door dialogs if the procedural door visuals start to feel thin beside the threshold art.

## Current Handoff - NPC and Enemy Art Integration

Last updated: 2026-07-04

Branch: `codex/chapter-2-completion`

### What Changed

- Added the new NPC and enemy portrait assets under `assets/portraits/characters/` and `assets/portraits/enemies/`.
- Wired selected NPC portraits through `src/data/portraits.ts`, preserving dialogue and map-token emoji fallbacks.
- Selected bolder fantasy ancestry reads for Smith Orin and Nella: Orin uses the Emberling/fireperson v2 portrait, and Nella uses the Tideborn/water-person v3 portrait.
- Wired selected enemy portraits through `src/data/enemies.ts` and the battle modal, preserving the existing enemy emoji fallback if art is missing or fails to load.
- Selected Roadwatcher v2 and False Sign Scratcher v2 for production; Roadwatcher v2 fixes the earlier Warden silhouette overlap.
- Marked the wired Chapter 1-2 portrait and enemy entries as available in `src/data/artworkPlan.ts`.
- Updated `docs/art/asset-manifest.md`, `docs/art/art-direction.md`, and the art prompt/review docs for the selected versions and bolder ancestry direction.

### Verification Run

Run before pushing this slice:

```bash
npm.cmd run build
npm.cmd run test:rules
npm.cmd run playtest:smoke
git diff --check
```

### Next Recommended Slice

1. Run a browser visual pass through Hearthhollow, Bramblecross, Westroot Trail, Crown Door Den, and at least one battle per enemy-art group.
2. Optimize production portrait PNGs before a public build; most source portraits are still roughly 2.3-3.0 MB each.
3. Generate future Chapter 3-5 portraits/enemies after the next story slice hardens.

## Current Handoff - Chapter 2 Playtest Polish

Last updated: 2026-07-09

Branch: `codex/chapter-2-completion`

### What Changed

- Generated and wired `assets/scenes/eddens-three-door-drawing-scene-v01.png` for the Edden's Drawing review dialog.
- Removed the early explicit "honest one has no handle" clue from active app text, item descriptions, and Chapter 2 story-plan metadata.
- Rewrote Edden's recovery-room dialog to sound more traumatized and fragmentary, with "back first / old side / listens behind" as the subtle delayed-payoff clue.
- Moved Hollis and Enna off outdoor Bramblecross map tiles; they are now accessed through the Watchhouse interior flow.
- Moved the Ada lens reminder into the Watchhouse briefing copy before departure.
- Added dialogue `portraitName` support so Edden's Recovery Room and Ada's Seal Lesson can keep scene titles while showing character portraits.
- Audited skill-check failure copy and tightened fail-forward results for the Watchhouse board, ledger, wall map, forged orders, broken cart, Lantern Shrine, and Briar Crown study so failures no longer reveal the same interpretive answer as successes.
- Changed map portrait tokens to crop toward faces instead of fitting the full half-body portrait into the small circular map marker. Dialogue still shows the full portrait.
- Opened Bramblecross road-art movement cells along `3,9` through `11,9`, `3,6` through `11,6`, `10,4` through `10,6`, `3,6` through `3,9`, and `11,6` through `11,9`; preserved the Root Cellar and town gate as walkable interactable tiles inside those runs.
- Corrected the Bramblecross pass by turning over-opened cells `4,7`, `4,8`, `5,8`, `7,8`, `8,7`, `8,8`, `5,4`, `7,4`, `8,4`, `8,5`, and `8,2` back into blocked `fenced_yard` cells.
- Updated the Chapter 2 playtest save to start outside the Watchhouse door instead of on Enna's old outdoor tile.
- Added the shopkeeper portrait header to shop modals so Smith Orin is visible in his shop; Ada also uses the same shopkeeper portrait slot in Willow Market.
- Turned the Hearthhollow well and Lantern Road pond into quiet walk-on discoveries: their map tokens are hidden, the tiles are walkable, and each auto-dialog fires only the first time the player steps onto it.
- Added `ada-willowmarket-portrait-no-lens-v01.png` and swapped Ada's portrait immediately after the player borrows the Willowmark Lens; pre-briefing Ada interactions now open a short dialogue instead of only setting a toast.

### Latest Verification

```bash
npm.cmd run build
npm.cmd run test:rules
npm.cmd run playtest:chapter2
npm.cmd run playtest:smoke
git diff --check
```

Latest local results:

- `npm.cmd run build` passed.
- `npm.cmd run test:rules` passed: 13 tests.
- `npm.cmd run playtest:chapter2` passed: 18 tests.
- `npm.cmd run playtest:smoke` passed: 1 test.
- `git diff --check` passed with normal Windows LF-to-CRLF warnings only.
- Live sanity against `http://127.0.0.1:5173/` passed for Orin's shop portrait, hidden well/pond map tokens, and one-time well/pond walk-on discovery dialogs.
- Live sanity against `http://127.0.0.1:5173/` passed for Ada's immediate no-lens portrait swap after borrowing the Willowmark Lens.

## Current Handoff - Player Hero Art Curation

Last updated: 2026-07-09

Branch: `codex/chapter-2-completion`

### What Changed

- Added generated player hero base art under `assets/portraits/player/`.
- Curated the visible working set down to 16 selected ancestry/gender variants:
  - `human-female-v03.png`
  - `human-male-v02.png`
  - `stonekin-female-v06.png`
  - `stonekin-male-v04.png`
  - `sylvan-female-v04.png`
  - `sylvan-male-v03.png`
  - `emberling-female-v06.png`
  - `emberling-male-v06.png`
  - `tideborn-female-v02.png`
  - `tideborn-male-v01.png`
  - `cloudling-female-v02.png`
  - `cloudling-male-v02.png`
  - `mossback-female-v02.png`
  - `mossback-male-v02.png`
  - `moonmark-female-v04.png`
  - `moonmark-male-v02.png`
- Moved non-selected generated versions into `assets/portraits/player/_alternates/` so the selected folder is easier to process.
- Added `assets/portraits/player/README.md` with the selected list and art-direction notes.

### Art Direction Notes

- Cloudlings should be allowed to read more ephemeral and spirit-like than the other ancestries.
- The selected v6 Emberlings, latest female Stonekin, and latest female Moonmark reflect current user preference.

### Next Reminder

The selected player hero images have now been cleaned to true transparent PNGs and are ready for game UI wiring.

## Current Handoff - Player Hero Art Wiring

Last updated: 2026-07-10

Branch: `codex/chapter-2-completion`

### What Changed

- Wired the selected transparent player hero variants through `src/data/playerArtwork.ts`: 8 Human heritage variants plus 14 non-Human ancestry variants.
- Added Human heritage support with fantasy-world labels: Hearthvale, Sunreach, Rainroot, and Dawnmere. New/default Human heroes normalize to Rainroot, and the player can choose a different heritage during character creation.
- Removed the old player-facing attitude/appearance selector; `appearanceId` remains as a neutral default save-compatibility field.
- Added a reusable `HeroArtwork` component that shows hero art when available and keeps a neutral avatar marker as the fallback.
- Replaced the emoji-only hero display in character creation preview, the player panel, battle hero card, and the map hero token.
- Tightened circular map-token portrait crops for both NPC portraits and player character art so the token centers on faces instead of necks/chests.
- Marked all shared hero artwork plan entries as available, including the Human heritage variants.
- Added the human sub-variant batch generation prompt at `docs/art/player-character/liams-game-human-subvariant-batch-prompt.md`.
- Moved leftover and superseded human variants into `assets/portraits/player/_alternates/` so the selected folder remains the curated set:
  - `human-female-africa-v03.png`
  - `human-male-africa-v01.png`
  - `human-male-america-v01.png`
  - `human-female-v03.png`
  - `human-male-v02.png`

### Verification To Run

```bash
npm.cmd run build
npm.cmd run test:rules
npm.cmd run playtest:chapter2
npm.cmd run playtest:smoke
git diff --check
```

### Post-Chapter 2 Planning Note

After Chapter 2 is playtested, finalized, committed, and pushed, use `docs/planning/post-chapter-2-technical-hardening.md` as the next pickup plan before starting Chapter 3 code. The intent is a focused hardening pass: lock a Chapter 2 complete fixture, reduce `App.tsx` risk, type story flags, add save migrations, validate map graphs, audit asset size, and extract reusable QA validators without starting a broad rewrite.

## Current Handoff - Chapter 2 Door And Den Token Art Wiring

Last updated: 2026-07-10

Branch: `codex/chapter-2-completion`

### What Changed

- Renamed the generated Crown Door Den token folder from `assets/icons/map tokens/` to `assets/icons/map-tokens/`.
- Renamed the generated door and token PNGs from generation-batch filenames to production-style filenames:
  - `crown-door-closeup-v01.png`
  - `lantern-door-closeup-v01.png`
  - `no-handle-door-closeup-v01.png`
  - `assets/icons/map-tokens/crown-den-*-token-v01.png`
- Wired the six transparent Crown Door Den active map-token images into `src/components/MapStage.tsx` while preserving text/icon fallbacks.
- Wired five transparent cleared-state Crown Door Den map-token images for spent den objectives.
- Renamed the generated Crown Door Den pursuit/tension UI icons into `assets/icons/ui/crown-den-*-icon-v01.png`.
- Wired the four tension icons into a compact Crown Door Den pursuit strip that appears while `crownDenAlertLevel` is active.
- Replaced Crown Door Den dialogue portrait placeholders (`wax`, `sign`, `book`, `link`, `map`, `!`, `C`) with image-backed token art and kept text fallbacks if image loading fails.
- Removed the visible `C` vestibule map token while keeping the vestibule floor tile walkable/inspectable.
- Added two floor-only Crown Door Den movement nodes at the central lower connector and the right-hand passage connector, with map-graph tests covering the new route.
- Updated map-token CSS so transparent object art displays cleanly without portrait-style face cropping.
- Wired the three generated door closeups into `DialogueVisual` for the Crown Door, Lantern Door, and No-Handle Door inspection panels.
- Added the promoted assets to `docs/art/asset-manifest.md` and noted the no-space token path in the prompt doc.

### Verification To Run

```bash
npm.cmd run build
npm.cmd run test:rules
npm.cmd run playtest:chapter2
npm.cmd run playtest:smoke
git diff --check
```

## Current Handoff - Post-Chapter 2 Hardening, Items 1-4

Last updated: 2026-07-12

Branch: `main`

### What Changed

- Added `public/saves/chapter-2-complete.json` as the checked-in "Chapter 2 Complete - Chapter 3 Ready" save fixture. It loads at Westroot Trail / Three-Door Threshold with `chapterTwoClear`, `westrootGateOpened`, `lioAlivePastGate`, `eddensDrawingValidated`, `briarCrownWatchingWestroot`, and `crownDoorDungeonCleared` set.
- Kept the existing `public/saves/chapter-2-playtest.json` fixture as the Chapter 1-complete / Chapter 2 briefing-start checkpoint.
- Added `CHAPTER_2_COMPLETE_SAVE_PATH` plus a "Load Chapter 3 Ready Save" title/load-modal action.
- Added save migration and normalization in `src/game/save.ts`; disk saves, slot saves, local checkpoints, and checked-in fixtures now pass through `migrateSavePayload`.
- Bumped `SAVE_FILE_VERSION` to 2. Migration fills missing default flags, normalizes missing Human heritage/appearance fields, normalizes moved Westroot graph positions, backfills Chapter 2 completion-derived flags, and maps a few legacy flag names to current names.
- Replaced the broad `Flags = Record<string, unknown>` shape with a typed `GameFlags` contract in `src/game/types.ts`.
- Added the missing `roadwatcherHardCleared` default flag because the hard Roadwatcher reward already writes it.
- Moved shared save-position helpers into `src/game/map.ts`.
- Added reusable map graph validation in `src/game/mapValidation.ts` for graph endpoints, blocked nodes, orphan nodes, required landmark reachability, and one-way links.
- Documented the current intentional one-way links for organic Root Cellar and Westroot Trail controls inside `DOCUMENTED_ONE_WAY_LINKS`.
- Expanded rules and Chapter 2 Playwright coverage for the new fixture, migrations, typed flag defaults, and reusable graph validation.

### Verification Run

```bash
npm.cmd run build
npm.cmd run test:rules
npm.cmd run playtest:chapter2
npm.cmd run playtest:smoke
git diff --check
```

Latest local results:

- `npm.cmd run build` passed.
- `npm.cmd run test:rules` passed: 16 tests.
- `npm.cmd run playtest:chapter2` passed: 19 tests.
- `npm.cmd run playtest:smoke` passed: 1 test.
- `git diff --check` passed with normal Windows LF-to-CRLF warnings only.

### Next Recommended Slice

Continue with the remaining post-Chapter 2 hardening items:

1. Extract more stable Chapter 2 scene text from `src/App.tsx`.
2. Add asset size/export audit guidance and/or a largest-production-assets script.
3. Move the built-in Dev Tools QA checks out of `App.tsx` into reusable validators.

## Current Handoff - Post-Chapter 2 Hardening, Items 5-7

Last updated: 2026-07-12

Branch: `main`

### What Changed

- Moved stable Chapter 2 review copy, scene metadata, door labels, Crown Door Den room text, companion reads, Edden recovery copy, Roadwatcher copy, and Chapter 2 completion copy into `src/story/chapter2.ts` under `CHAPTER_2_SCENE_COPY` and small formatting helpers.
- Kept the imperative Chapter 2 callback flow in `src/App.tsx`; the app now reads the stable copy from the story module instead of owning the large dialogue blocks directly.
- Fixed the threshold companion-read function scope while touching the Chapter 2 threshold flow so the "Ask your companion for their read" choice stays available from the outer app component scope.
- Added `scripts/audit-assets.mjs` plus `npm.cmd run audit:assets` as a report-only largest-production-assets command. The script scans `assets/maps`, `assets/portraits`, `assets/scenes`, and `assets/icons`, reports dimensions where possible, and marks files over the documented target ranges.
- Added production export discipline to `docs/art/asset-manifest.md` and linked it from `docs/art/art-direction.md`: source/concept art stays separate, opaque maps/portraits/scenes should get WebP or AVIF derivatives, transparent icons/tokens/hero cutouts remain PNG, and fallbacks stay preserved.
- Added `src/game/qa.ts` with reusable pure game QA checks for map shape/metadata, shop and recipe IDs, companion definitions, battle pouch IDs, item-granted skills, graph validation, chapter contracts, art contracts, guest NPC safety, and Chapter 2 puzzle divergence.
- Slimmed the Dev Tools QA button in `src/App.tsx` so it calls `runGameQaChecks` and only supplies live runtime callback checks from inside the component.
- Expanded rules coverage for Chapter 2 copy extraction, reusable QA checks, and asset audit docs/script discoverability.

### Verification Run

```bash
npm.cmd run audit:assets -- --limit=5
npm.cmd run build
npm.cmd run test:rules
npm.cmd run playtest:chapter2
npm.cmd run playtest:smoke
git diff --check
```

Latest local results:

- `npm.cmd run audit:assets -- --limit=5` passed and reported the current largest production assets; top files are still multi-MB PNG maps, which is expected before web derivatives are created.
- `npm.cmd run build` passed.
- `npm.cmd run test:rules` passed: 18 tests.
- `npm.cmd run playtest:chapter2` passed: 19 tests.
- `npm.cmd run playtest:smoke` passed: 1 test.
- `git diff --check` passed with normal Windows LF-to-CRLF warnings only.

### Next Recommended Slice

Start the Chapter 3 vertical slice contract from `docs/planning/post-chapter-2-technical-hardening.md`: enter Chapter 3 from the checked-in Chapter 2 complete fixture, add placeholder playable Westroot hub flow first, and keep Chapter 1/2 smoke paths green before adding final Chapter 3 art.

## Current Handoff - Asset Runtime Split And Repo Cleanup

Last updated: 2026-07-12

Branch: `main`

### What Changed

- Split asset storage by runtime intent. Shipped game assets now live in `assets/maps/`, `assets/portraits/`, `assets/scenes/`, and `assets/icons/`; reference-only material lives under `assets/reference/`.
- Moved the former top-level `art/characters/` proof work to `assets/reference/paper-doll/characters/` and updated the paper-doll docs/scripts to use the new path.
- Moved Chapter 1 concept art and its top-level manifest docs into `assets/reference/concept/` and `docs/art/archive/`.
- Added `assets/README.md` and `assets/reference/README.md` to document shipped vs. reference asset folders.
- Added `scripts/optimize-assets.mjs` plus `npm.cmd run optimize:assets`. The optimizer preserves full-size originals in `assets/reference/source-art/`, moves non-imported production-folder images to `assets/reference/alternates/`, and leaves optimized runtime derivatives in the shipped asset folders.
- Converted opaque imported maps, scenes, portraits, and enemy art to WebP runtime files. Transparent icons, map tokens, UI symbols, and full-body hero art remain PNG.
- Updated `src/` asset imports for the WebP runtime derivatives while preserving existing emoji/text fallbacks.
- Updated `docs/art/asset-manifest.md`, `docs/art/art-direction.md`, README asset notes, and rules coverage for the new asset workflow.
- Installed `sharp` as a dev dependency for local image optimization.
- Updated Vite to `8.1.4` after `npm audit` flagged the old Vite range; `npm.cmd audit --audit-level=high` now reports zero vulnerabilities.
- Removed ignored generated local clutter (`dist/`, `test-results/`, and `.vite-dev.*` logs). These are safe to delete and are recreated by build/playtest commands.

### Asset Result

- `npm.cmd run optimize:assets` optimized 98 imported assets.
- Imported runtime asset payload went from 151.82 MB to 15.31 MB.
- `npm.cmd run audit:assets -- --limit=10` reports all largest shipped assets as `ok`; the largest runtime image is under 500 KB.

### Verification Run

```bash
npm.cmd run optimize:assets
npm.cmd run audit:assets -- --limit=10
npm.cmd run build
npm.cmd audit --audit-level=high
npm.cmd run test:rules
npm.cmd run playtest:chapter2
npm.cmd run playtest:smoke
git diff --check
```

Latest local results:

- `npm.cmd run optimize:assets` passed; repeat run moved 0 additional alternates.
- `npm.cmd run audit:assets -- --limit=10` passed.
- `npm.cmd run build` passed. Vite still reports the single JS chunk slightly over 500 KB, which is separate from image payload size.
- `npm.cmd audit --audit-level=high` passed: 0 vulnerabilities.
- `npm.cmd run test:rules` passed: 18 tests.
- `npm.cmd run playtest:chapter2` passed: 19 tests.
- `npm.cmd run playtest:smoke` passed: 1 test.
- `git diff --check` passed with normal Windows LF-to-CRLF warnings only.

### Next Recommended Slice

Start Chapter 3 from the checked-in Chapter 2 complete fixture, and keep the optimized asset workflow in place when adding Westroot hub art: source/concept/alternate images under `assets/reference/`, runtime derivatives only in the shipped asset folders, then run `npm.cmd run optimize:assets` and `npm.cmd run audit:assets`.

## Current Handoff - Chapter 3 Westroot Vertical Slice And Map Prompt Pack

Last updated: 2026-07-12

Branch: `codex/chapter-3-vertical-slice`

### What Changed

- Added `docs/art/prompts/chapter-3-westroot-hub-map.md`, a ChatGPT-ready map prompt pack. Chapter 3 needs one connected Westroot Hub gameplay map; the pack also includes a route-readable alternate and a Cargo Siding contingency prompt that should only be used if playtesting proves an inset map is needed.
- Added the fallback-safe `westrootHub` map, with placeholder First Westroot Gate, Rootmarket, Mossgarden, Witness Stones, Split Hall, Cargo Siding, and Rootbread Hatch nodes. It intentionally has no final background image yet.
- The checked-in Chapter 2-complete fixture now loads at the First Westroot Gate, so Chapter 3 testing never requires replaying Chapter 2.
- Added the first playable Chapter 3 loop: Bramwell's limited welcome, Quill and Noma's community voices, the optional Rootbread Promise, a fail-forward Witness Stones sequence, a simultaneous Cargo Siding encounter, and the Split Hall resolution/Chapter 4 handoff.
- Added Chapter 3 typed flags, quest journal steps, fallback map tokens, enemy and reward data, and Chapter 3 scene copy in `src/story/chapter3.ts`.
- Added `npm.cmd run playtest:chapter3` and its Playwright coverage. The test proves the Chapter 3-ready save reaches Westroot and that an incorrect Witness Stones choice recovers into the correct sequence.
- Kept all art and token fallbacks intact; final map art is an overlay replacement task, not a movement-system rewrite.

### Verification Run

```bash
npm.cmd run build
npm.cmd run test:rules
npm.cmd run playtest:chapter1
npm.cmd run playtest:chapter2
npm.cmd run playtest:chapter3
npm.cmd run playtest:smoke
git diff --check
```

Latest local results:

- `npm.cmd run build` passed.
- `npm.cmd run test:rules` passed: 21 tests.
- `npm.cmd run playtest:chapter1` passed: 1 test.
- `npm.cmd run playtest:chapter2` passed: 19 tests.
- `npm.cmd run playtest:chapter3` passed: 1 test.
- `npm.cmd run playtest:smoke` passed: 1 test.
- `git diff --check` passed with normal Windows LF-to-CRLF warnings only.

### Next Recommended Slice

1. Generate Westroot Hub candidates from `docs/art/prompts/chapter-3-westroot-hub-map.md`; select only after comparing path clarity and overlay safe space.
2. Put raw generations in `assets/reference/`, promote the selected opaque map to `assets/maps/`, then run `npm.cmd run optimize:assets` and `npm.cmd run audit:assets`.
3. Wire the selected background into `src/data/maps.ts`, tune `src/data/mapVisuals.ts` with Map Debug on/off, and preserve the Westroot placeholder fallback until visual QA passes.
4. Expand the Chapter 3 Playwright path from the Witness Stones through Cargo Siding, Split Hall, and the completion flags before adding final portraits and scene art.

## Current Handoff - Westroot Hub Art Integration

Last updated: 2026-07-12

Branch: `codex/chapter-3-vertical-slice`

### What Changed

- Promoted the user-provided Westroot Hub source map into the runtime asset flow. The original `westroot-hub-map-v01.png` now lives under `assets/reference/source-art/assets/maps/`; the imported runtime derivative is `assets/maps/westroot-hub-map-v01.webp`.
- The 1672x941 opaque source was optimized to a 1600x900 WebP runtime asset (about 413 KB), within the documented map budget.
- Wired the WebP as `MAPS.westrootHub.backgroundImage` and marked Westroot Hub map art available in `src/data/artworkPlan.ts` and `docs/art/asset-manifest.md`.
- Replaced the loose Westroot Hub grid with a connected navigation graph, then placed its gate bridge, Rootmarket, Mossgarden, Witness Stones, Split Hall, Cargo Siding, and Rootbread Hatch nodes directly on their painted landmarks in `src/data/mapVisuals.ts`.
- Visual browser QA confirmed the initial fog now follows the painted gate bridge instead of revealing disconnected map pockets. The Chapter 3 Playwright path was adjusted to use the graph's real route to Mossgarden.

### Verification Run

```bash
npm.cmd run audit:assets -- --limit=12
npm.cmd run build
npm.cmd run test:rules
npm.cmd run playtest:chapter1
npm.cmd run playtest:chapter2
npm.cmd run playtest:chapter3
npm.cmd run playtest:smoke
git diff --check
```

### Next Recommended Slice

1. Continue the Chapter 3 automated golden path through Cargo Siding, Split Hall, and the Chapter 4 handoff.
2. Use Map Debug after any future Westroot image replacement; retain the graph and tune only node anchors, not freeform movement.
3. Generate the Chapter 3 Westroot NPC portraits and any selected story-scene closeups after the core gameplay pass is human-playtested.

## Current Handoff - Chapter 3 Full Story Flow

Last updated: 2026-07-12

Branch: `codex/chapter-3-vertical-slice`

### What Changed

- Promoted the full Chapter 3 script, not the former abbreviated vertical-slice copy, as the playable flow source.
- Expanded Rootmarket into Quill's complete introduction and old-road follow-up choices, and added Auntie Lume's Rootbread Promise conversation.
- Restored the sealed-hatch sequence: the Mossback child, Lio's blue-thread knot, the promise completion, and a visible side-quest journal entry.
- Added Witness Stone inspection copy and the fail-forward correction outcome now awards the Witness Stone Rubbing immediately while keeping the correct sequence available.
- Expanded Cargo Siding into lens, wax, ledger, and crate inspections; the true multi-enemy encounter remains intact.
- Added a save-safe Cargo Transfer Tag story item with emoji fallback. After the Cargo Siding battle, the player can secure a captured runner or let the runner escape; both branches preserve the required evidence and Chapter 3 completion route.
- Restored Split Hall's three player responses, its full community resolution, the Mossgarden closing handoff, and sparse companion reactions for the major Chapter 3 beats.
- Expanded `tests/chapter3.spec.ts` to cover the Rootbread/Witness route and the Cargo/Split Hall/Chapter 4 handoff route.

### Verification Run

```bash
npm.cmd run build
npm.cmd run test:rules
npm.cmd run playtest:chapter1
npm.cmd run playtest:chapter2
npm.cmd run playtest:chapter3
npm.cmd run playtest:smoke
git diff --check
```

Latest local results:

- `npm.cmd run build` passed.
- `npm.cmd run test:rules` passed: 21 tests.
- `npm.cmd run playtest:chapter1` passed: 1 test.
- `npm.cmd run playtest:chapter2` passed: 19 tests.
- `npm.cmd run playtest:chapter3` passed: 2 tests.
- `npm.cmd run playtest:smoke` passed: 1 test.

### Next Recommended Slice

1. Human-playtest the fuller Chapter 3 script and adjust pacing or choice wording without reducing its story beats.
2. Promote the selected Chapter 3 portrait, enemy, icon, and scene art from the prompt pack, then wire it through the fallback-safe registries.
3. Keep Map Debug on/off visual QA after any Westroot map or scene art replacement.

## Current Handoff - Chapter 3 Production Art Integration

Last updated: 2026-07-13

Branch: `codex/chapter-3-vertical-slice`

### What Changed

- Selected and wired the final Chapter 3 NPC portraits: Bramwell, Quill, Auntie Lume v02, Noma v02, and the Rootbread child v02. Dialogue retains emoji fallbacks if an image fails.
- Selected and wired the Briar Cargo Runner and Seal-Forged Sentry battle portraits, while preserving their existing battle icons as fallbacks.
- Selected and wired the Rootbread Charm plus corrected Witness Stone Rubbing v02 and Cargo Transfer Tag v02 item icons.
- Added six story-scene images to their matching beats: First Westroot Gate, Witness Stones, Rootbread Promise, Cargo Siding, Split Hall resolution v03, and Mossgarden closing mark.
- Extended the Chapter 3 Playwright path to assert all six scene-image references, and added static registry coverage for selected portraits, enemy artwork, icons, and art-plan availability.
- Ran the production asset optimizer. Opaque portraits/enemies/scenes are now 1200px/1600px WebP runtime assets; transparent icons remain PNG. Full-size originals are under `assets/reference/source-art/`; earlier v01/v02 choices and source sheets are under `assets/reference/alternates/`.
- Updated `docs/art/asset-manifest.md` and `src/data/artworkPlan.ts` to record the selected Chapter 3 production set.

### Verification Run

```bash
npm.cmd run optimize:assets
npm.cmd run audit:assets
npm.cmd run build
npm.cmd run test:rules
npm.cmd run playtest:chapter1
npm.cmd run playtest:chapter2
npm.cmd run playtest:chapter3
npm.cmd run playtest:smoke
git diff --check
```

Latest local results:

- Asset optimization reduced imported runtime payload from 198.71 MB to 19.59 MB and archived 9 unselected Chapter 3 files.
- `npm.cmd run audit:assets` passed; selected Chapter 3 scenes are 1600×900 and within the documented runtime range.
- `npm.cmd run build` passed.
- `npm.cmd run test:rules` passed: 22 tests.
- `npm.cmd run playtest:chapter1` passed: 1 test.
- `npm.cmd run playtest:chapter2` passed: 19 tests.
- `npm.cmd run playtest:chapter3` passed: 2 tests.
- `npm.cmd run playtest:smoke` passed: 1 test.
- `git diff --check` passed with normal Windows LF-to-CRLF warnings only.

### Next Recommended Slice

1. Do one human visual playtest of Chapter 3 at desktop and narrow-mobile widths, focusing on dialogue scrolling around the six illustrations.
2. When Chapter 4 art is ready, use the same source-art/alternate/runtime split and retain the existing fallback UI.

## Current Handoff - Chapter 1 Playtest Polish And Dialogue Art

Last updated: 2026-07-16

Branch: `codex/chapter-3-vertical-slice`

### What Changed

- Applied the queued Chapter 1 human-playtest pass covering story sequencing, map interactions, camp behavior, crafting copy, companion-command clarity, narrow battle layout, and dialogue presentation.
- Kept the forged-order reveal after the Bramble Boar fight and made Elder Brynn the report-back authority before the player leaves Hearthhollow.
- Made the Hearthhollow well a one-time walk-on discovery, moved Sela of the Loom near the well crowd, aligned the Bramblecross notice board, and made Hollis lead the player directly to the Root Cellar.
- Reworked the latest-update presentation, camp feedback, recipe benefit copy, worried-traveler testimony, and Chapter 1 naming/exit-gate continuity.
- Replaced the highest-value generic dialogue symbols with intentional production art: Courier Satchel evidence, the complete Watchhouse case wall and four crops, the Root Sigil and Route Mural crops, and a true-alpha Briar Crown mark.
- Reconnected the formerly orphaned Route Mural node to the Root Cellar navigation graph.
- Added focused Chapter 1 and rules coverage for the revised story, interactions, companion commands, and dialogue art.
- Added `docs/playtest-notes/2026-07-16-playtest-handoff.md` as the concise completed-work and remaining-work checkpoint.

### Asset Result

- The three opaque dialogue masters are optimized WebP runtime scenes with full-size PNG sources under `assets/reference/source-art/`.
- The Briar Crown mark is a 512×512 true-alpha runtime PNG; its 1254×1254 source is preserved under `assets/reference/source-art/`.
- `src/data/dialogueArt.ts` is the reusable registry for full scenes, focused crops, and transparent emblem presentation.

### Resume On Another Machine

```bash
git fetch --all --prune
git switch codex/chapter-3-vertical-slice
git pull --ff-only
npm install
npm.cmd run build
npm.cmd run test:rules
npm.cmd run playtest:chapter1
npm.cmd run playtest:chapter2
npm.cmd run playtest:chapter3
npm.cmd run playtest:smoke
```

If the branch does not exist locally yet, use `git switch --track origin/codex/chapter-3-vertical-slice`.

### Verification Run

- `npm.cmd run optimize:assets` passed: 120 imported assets; no selected asset was archived.
- `npm.cmd run audit:assets -- --limit=10` passed: 120 production images scanned.
- `npm.cmd run build` passed; the existing slightly-over-500-KB JavaScript chunk warning remains documented as follow-up work.
- `npm.cmd run test:rules` passed: 24 tests.
- `npm.cmd run playtest:chapter1` passed: 11 tests.
- `npm.cmd run playtest:chapter2` passed: 19 tests.
- `npm.cmd run playtest:chapter3` passed: 2 tests.
- `npm.cmd run playtest:smoke` passed: 1 test.
- `git diff --check` passed with normal Windows LF-to-CRLF warnings only.

### Next Recommended Slice

Use `docs/playtest-notes/2026-07-16-playtest-handoff.md` as the source of truth. The first priorities are narrow-mobile human QA, a full Chapter 3 pacing playtest, and completing the remaining stock-dialogue-art migration without disturbing the working Chapter 1 baseline.

## Current Handoff - Chapter 1 Road And Notice Follow-Up

Last updated: 2026-07-16

Branch: `codex/chapter-3-vertical-slice`

### What Changed

- Rewrote the worried traveler's follow-up so he fully believes and obeys the apparent Crown order rather than diagnosing the forgery.
- Made the Lantern Road bandit encounter trigger across the eastern road corridor after the planted order is found. Missing the hidden battle tile no longer allows the player to bypass the ambush.
- Kept Lantern Road on its tuned grid movement model; a full hand-authored graph remains optional rather than necessary for this fix.
- Moved the Bramblecross notice board from logical tile `7,4` to `7,5` while preserving its painted-map anchor. It is now accessible from below and the left, matching the artwork.
- Removed the unwanted seal-analysis sentence from the public notice board, separated Ada's side-quest notice from the cellar evidence collection, and expanded Hollis's explanation of why the player needs the public notices before entering the cellar.
- Updated the Chapter 1 canonical story script and focused regression coverage for these behaviors.

### Stock-Icon Replacement Follow-Up

- Replaced the Watchhouse evidence-card emoji with existing scene crops, map crops, the courier satchel scene, and the Briar Crown mark. Empty evidence slots are now deliberate text-only placeholders.
- Added portrait-led Watchhouse controls for Enna and Hollis, removed the generic interior subtitle, and staged Hollis's concern about Edden so the door is not named before the player knows him.
- Replaced direct companion emoji in the Companion menu and battle party card with existing portraits.
- Registered existing artwork for the Split Crown Slat, Briar Signmaker's Ledger, and Cleaned Lantern Mark.
- Added and wired five transparent level-up emblems. The original growth emoji remain only as image-error fallbacks; Craft uses `level-up-craft-v02.png`.
- Saved the generation handoff in `docs/art/prompts/dialog-stock-icon-replacement-prompt-pack.md` and updated `docs/planning/dialog-stock-icon-replacement-plan.md` with the completed and remaining audit work.

### Verification

- `npm.cmd run build` passed.
- `npm.cmd run test:rules` passed: 25 tests.
- `npm.cmd run playtest:chapter1` passed: 14 tests (13 in the full run plus the corrected golden-path selector rerun).
- `npm.cmd run playtest:smoke` passed: 1 test.
- `npm.cmd run optimize:assets` produced 512 px runtime emblems and preserved their full-size true-alpha sources.
- `npm.cmd run audit:assets -- --limit=10` passed: 125 production images scanned, with no over-target assets.
- `git diff --check` passed with normal Windows LF-to-CRLF warnings only.

## Current Handoff — Bramblecross V2 And Responsive Gameplay Shell

Last updated: 2026-07-17

### What Changed

- Promoted the user-generated Bramblecross town map v2, optimized it to `assets/maps/bramblecross-town-map-v02.webp`, and preserved the full PNG source under `assets/reference/source-art/`.
- Moved the Old Root Cellar interaction from `(5,6)` to `(3,5)` and focused its painted-map point at `(25.2%, 49.7%)`, on the new visible cellar steps. The former cellar tile is ordinary road again.
- Repaired the cramped Adventure Menus presentation: tabs now sit below the heading, and inventory items use readable full-width cards instead of two squeezed columns.
- Completed the functional combat-responsive pass with a persistent action dock below the `2xl` breakpoint. It keeps hero HP, selected-target HP, skills, items, and companion command together while the battlefield scrolls.
- Added `docs/planning/gameplay-ux-redesign-plan.md` with the recommended map-first shell, desktop menu drawer, mobile bottom sheet, and phased implementation plan.
- Recorded the user's Paint.NET alpha-cleaned level-up files as the authoritative sources; do not replace them with the earlier cleanup working files.

### Verification

- `npm.cmd run optimize:assets` passed: 125 imported assets optimized; Bramblecross v1 moved to reference alternates.
- `npm.cmd run build` passed.
- `npm.cmd run test:rules` passed: 25 tests.
- Focused Chapter 1 responsive/map tests passed: 3 tests.
- `npm.cmd run playtest:chapter1` passed: 16 tests.
- `npm.cmd run playtest:smoke` passed: 1 test.
- `npm.cmd run audit:assets -- --limit=10` passed: Bramblecross v2 is 1448×1086 WebP at approximately 433 KB and within target.

## Current Handoff — Willowmark V2 And Room-Aware Cellar Fog

Last updated: 2026-07-17

### What Changed

- Selected `willowmark-seal-v02.png` for the completed Watchhouse case wall. Its defect is a lens-level nick in the left leaf; v1 is retained under reference alternates.
- Optimized the selected 1448×1086 source into a 512 px runtime PNG while preserving the full-resolution v2 under source art.
- Updated Ada's runtime and canonical Chapter 2 wording so the identifying nick consistently belongs to the left leaf.
- Added eight authored Root Cellar fog-reveal areas. Corridors retain narrow path visibility, while entering a chamber reveals most of that room and keeps it discovered.
- Made Smith Orin's weapon complete the main **Prepare for the road** objective. The old hatchet remains optional backup equipment and no longer outranks later story objectives when left at home.
- Updated older Chapter 2 and Chapter 3 location assertions to use accessible map interaction names after removal of the former below-map location sentence.

### Verification

- `npm.cmd run optimize:assets` passed: 126 imported assets; Willowmark v1 moved to reference alternates.
- `npm.cmd run audit:assets -- --limit=10` passed: 126 production images scanned.
- `npm.cmd run build` passed.
- `npm.cmd run test:rules` passed: 26 tests.
- `npm.cmd run playtest:chapter1` passed: 19 tests.
- `npm.cmd run playtest:chapter2` passed: 19 tests.
- `npm.cmd run playtest:chapter3` passed: 2 tests.
- Desktop and narrow-width browser QA confirmed that room masks expand coherently while untouched rooms remain obscured.

### Canonical Pickup

Use `docs/playtest-notes/2026-07-17-current-status.md` for the concise current state, verified commands, and prioritized remaining work. This file remains the chronological implementation history.

## Current Handoff — Chapter 1 Ending And Chapter 2 Transition

Last updated: 2026-07-17

### What Changed

- Moved the formal **Chapter 1 Complete: The Road That Lied** presentation to the sealed-door proof pickup after the Briar Knot Warden fight.
- Combined the cellar report, Westroot explanation, and Chapter 2 expedition organization into one Watchhouse conversation. Its closing choice now sets `chapterReported`, `chapterTwoStarted`, and `chapterTwoBriefed` together.
- Kept the Watchhouse's Westroot briefing available afterward as an optional review and as a compatibility path for older saves.
- Updated the combined briefing to identify Mara, Edden, and Ada as the next preparation threads without repeating the Westroot premise in a second required Enna interaction.
- Gated Edden's drawing review on `eddenDrawingReceived`; the briefing now leaves room for his testimony until the player visits him and receives the drawing.
- Replaced Mayor Anwen's cellar warning with post-cellar and post-report dialogue once Chapter 1 is cleared.
- Collapsed the detailed Chapter 1 case wall into a compact archive after the report, removing the four obsolete evidence actions while keeping the active Westroot preparation controls.
- Companion story reactions now require the companion to have positive HP. A living companion's sealed-door reaction remains available from the Chapter 1 completion tableau after the player takes the Warden Chain and Edden's cloth; a downed companion offers no reaction control.
- Corrected the Root Cellar stairs so they return to the painted Bramblecross cellar entrance at `(3,5)` instead of the retired `(6,6)` location.
- Added Chapter 1 browser coverage for the completion tableau, merged transition, and corrected cellar return.
- Updated the canonical Chapter 1 story script to treat the Watchhouse report as the combined epilogue and Chapter 2 opening.

### Verification

- `npm.cmd run build` passed; the existing slightly-over-500-KB JavaScript chunk warning remains.
- `npm.cmd run optimize:assets` passed: 128 imported assets optimized; the two new full-size PNGs were preserved under source art and emitted as runtime WebPs.
- `npm.cmd run audit:assets -- --limit=10` passed: 128 production images scanned, with both new assets within the documented map/scene targets.
- `npm.cmd run test:rules` passed: 26 tests.
- `npm.cmd run playtest:chapter1` passed: 23 tests.
- `npm.cmd run playtest:chapter2` passed: 19 tests.
- `npm.cmd run playtest:smoke` passed: 1 test.
- `git diff --check` passed with normal Windows line-ending warnings only.

### Artwork Follow-Up

The selected Chapter 1 ending scene is wired into the completion dialogue, and the Root Cellar now swaps to a cleared painted background after the Warden falls. Runtime WebP derivatives live in `assets/scenes/` and `assets/maps/`; full-resolution PNG sources are preserved under `assets/reference/source-art/`.

## Current Handoff — Downed Companion System Pass

Last updated: 2026-07-17

### What Changed

- Added the shared `isCompanionConscious` rule so recruitment and ability to act are no longer treated as the same state.
- Applied the rule to Chapter 1 case-wall/report reactions, Chapter 2 briefing/departure narration and all threshold/door reads, and Chapter 3 story reactions.
- Downed companions remain recruited and recoverable, but do not speak, perform physical story actions, satisfy cellar-readiness language, or receive victory XP.
- The quest journal now marks a recruited 0-HP companion as **Downed** and directs the player toward rest, shelter, camp, or a healing item.
- Fixed battle-item revival so a companion healed from 0 HP takes the immediately following companion turn instead of being skipped by stale pre-heal state.
- Made the Briar Knot Warden victory flow directly into the Sealed Iron Door. The post-boss reveal cannot be dismissed before the proof is collected, so the player cannot leave a defeated cellar with `chapterOneClear` still unset.
- Made the companion's sealed-door reaction a persistent one-time beat; once heard, its action is hidden from both the door and the Chapter 1 ending tableau.
- Added Chapter 1–3 browser coverage plus a rules-level availability contract.

### Verification

- `npm.cmd run build` passed; the existing slightly-over-500-KB JavaScript chunk warning remains.
- `npm.cmd run test:rules` passed: 27 tests.
- `npm.cmd run playtest:chapter1` passed: 27 tests.
- `npm.cmd run playtest:chapter2` passed: 20 tests.
- `npm.cmd run playtest:chapter3` passed: 3 tests.
- `npm.cmd run playtest:smoke` passed: 1 test.

## Current Handoff — Persistent Choices And One-Time Action Pass

Last updated: 2026-07-17

### What Changed

- Added a persistent companion roster. Sending a companion to the inn and inviting them back now restores their HP, XP, level, and learned progress instead of rebuilding a fresh companion. The currently active companion is marked **Traveling** and cannot be recruited again.
- Split repeatable skill checks into explicit **attempted** and **succeeded** state. The Watchhouse evidence checks, shrine study, cart tracks, Briar Crown examination, and companion recruitment checks no longer reroll or award repeat XP when reviewed.
- Hid exhausted one-time actions such as the pond forage and completed door reactions. Repeatable reference material remains available with review-oriented labels and the remembered result.
- Separated Chapter 2 clue observation from clue resolution. The Westward Cut can still be copied on the return trip after an outbound study, and early questions to Mara or Edden remain actionable once the matching shelter or Lantern clues are found.
- Kept the Crown and Lantern Door NPC/companion opinions one-time, and removed the failed Lantern supply-door attempt after it has been tried.
- Gave Noma's three Chapter 3 information topics independent state. Asking one question no longer discards the other two; each remains available until asked.
- Extended save migration for the companion roster and all new choice-state flags so older saves remain loadable.

### Interaction-State Rule

For future story actions, persist the three concepts separately when they can diverge: whether an action was attempted, what result it produced, and whether a later clue actually resolved it. A review must not reroll a remembered check, and collecting an unrelated clue must not silently consume an unanswered action.

### Verification

- `npm.cmd run build` passed; the existing slightly-over-500-KB JavaScript chunk warning remains.
- `npm.cmd run test:rules` passed: 27 tests.
- Combined Chapters 1–3 browser suite passed: 56 tests (29 Chapter 1, 23 Chapter 2, and 4 Chapter 3).
- Focused regression coverage confirms companion progress survives inn swaps, exhausted actions disappear, Westroot clues work in either order, and Noma preserves unanswered topics.

## Current Handoff — Compact Grouped Dialogue Choices

Last updated: 2026-07-17

### What Changed

- Added an opt-in grouped layout to the shared dialogue renderer. Existing dialogues remain single-column unless they explicitly request grouping.
- Applied the layout to the Three-Door Threshold: the three door approaches share a responsive row, Mara and companion reads share a second row when available, and **Step back** remains a quieter full-width exit.
- Preserved touch-friendly minimum button heights. Groups use three columns on wide screens, two columns at intermediate widths, and full-width stacked actions on phones.
- Added browser coverage that checks the threshold's wide-screen row and its phone-width stack.

### Verification

- `npm.cmd run build` passed; the existing slightly-over-500-KB JavaScript chunk warning remains.
- `npm.cmd run test:rules` passed: 27 tests.
- Combined Chapters 1–3 browser suite passed: 57 tests (29 Chapter 1, 24 Chapter 2, and 4 Chapter 3).
- `npm.cmd run playtest:smoke` passed: 1 test.
- `git diff --check` passed with normal Windows line-ending warnings only.

## Current Handoff — Three-Door Close-Up And Backtracking Pass

Last updated: 2026-07-17

### What Changed

- Retired the obsolete **False Crown Passage** preview. Before the Roadwatcher's split slat is found, the Crown Door does not open and reveals nothing about the den beyond it.
- Trying the locked door now records only `crownDoorTried` and points out the hidden notch. Deliberately trusting the false Crown Sign still records the intended messy-route mistake, but ends at the same sealed door instead of granting premature knowledge.
- Added an opt-in split presentation to the shared dialogue modal and applied it to the Crown, Lantern, and No-Handle Door close-ups. On wider screens, the copy begins beside the art and is visible immediately; narrow screens stack the same content.
- Removed the redundant captions beneath single-door artwork. The dialogue title remains the one accessible visible label.
- Grouped each door's investigation actions, character reads, and consequential actions into compact responsive rows while preserving full-width phone targets.
- Made **Step back** at the Three-Door Threshold restore the trail node used to enter it. The previous node is retained if the player closes and manually reopens the threshold dialogue.

### Verification

- `npm.cmd run build` passed; the existing slightly-over-500-KB JavaScript chunk warning remains.
- Focused Chapter 2 browser coverage confirms the locked Crown Door reveals no passage, false-sign trust ends at the sealed door, all three close-ups expose their copy at desktop and phone widths, and threshold backtracking restores the prior map node.
- `npm.cmd run test:rules` passed: 27 tests.
- Combined Chapters 1–3 browser suite passed: 60 tests (29 Chapter 1, 27 Chapter 2, and 4 Chapter 3).
- `npm.cmd run playtest:smoke` passed: 1 test.
- `git diff --check` passed with normal Windows line-ending warnings only.

## Current Handoff — Threshold Readability And Door Return-State Pass

Last updated: 2026-07-18

### What Changed

- Applied the split scene layout to the Three-Door Threshold itself. The threshold copy now begins beside the illustration on wider screens instead of below it.
- At phone widths, required prose appears before a shorter stacked illustration. Players no longer need to discover the internal scrollbar to understand the scene.
- Kept the compact action area available without forcing a ceremonial scroll through already-read prose.
- Fixed the Lantern Door-to-sign return loop so `lanternSignCleaned` and related local state are carried through every dialogue transition.
- Cleaning the Lantern Sign now awards XP only once. Later visits are labeled **Review the Lantern Sign**, preserve the cleaned copy, and never restore the cleaning action.
- Applied the same inspect/review distinction to the Crown Sign once it has been resolved.
- Companion opinions at the Crown, Lantern, and No-Handle Doors now return to the exact door that launched them. Each return carries its one-time reaction flag and the door's current local state, so the opinion remains consumed.

### Verification

- `npm.cmd run build` passed; the existing slightly-over-500-KB JavaScript chunk warning remains.
- Focused Chapter 2 coverage confirms threshold prose is immediately visible at 1400×900 and 430×932, Lantern cleaning remains at one XP award across repeated reviews, and all three companion reads return to their originating doors.

## Current Handoff — Save-Gate Clarity And Encounter Marker Pass

Last updated: 2026-07-18

### What Changed

- Reproduced the user-provided **Mossgirl - Westroot Trail** save through the real disk file-picker path. Its repair flags are complete and the No-Handle Door opens correctly after the player repeats the old road phrase.
- Kept the second phrase as the intentional password beat. When the door is ready, its copy now says so directly and the opening phrase becomes a highlighted primary choice with an explicit consequence.
- Removed map overlays from the False Detour Notice and Crown Den clue/exit stations. Their locations remain readable in the painted maps and through navigation hitboxes.
- Added enemy-art markers for visible encounters: the south-gate boar, Root Cellar skulk, Briar Roadwatcher, releasable thorn-collared hound, fixed Crown Den guard, and Cargo Siding threat. Defeated/resolved markers disappear.
- Kept intentionally hidden ambushes unmarked. The Briar Knot Warden also remains unmarked because the guardian is already painted into the Root Cellar map.

### Verification

- `npm.cmd run build` passed; the existing slightly-over-500-KB JavaScript chunk warning remains.
- `npm.cmd run test:rules` passed: 27 tests.
- Combined Chapters 1–3 browser suites passed: 65 tests (30 Chapter 1, 31 Chapter 2, and 4 Chapter 3).
- `npm.cmd run playtest:smoke` passed: 1 test.
- `git diff --check` passed with normal Windows line-ending warnings only.

## Current Handoff — Westroot Hub Navigation And Chapter 3 Entry Order

Last updated: 2026-07-18

### What Changed

- Rebuilt the Westroot Hub graph around the painted entrance road and plaza. Added short intermediate path nodes so movement follows visible stonework instead of hopping between distant landmark coordinates.
- Increased path reveal width and added room-aware fog areas for the gate approach, Rootmarket, central plaza, Mossgarden, Witness Stones, Split Hall, Cargo Siding, and Rootbread Hatch.
- Removed the duplicate non-navigable Rootmarket tile and added every Chapter 3 hub landmark to reusable map-graph validation.
- Made Bramwell’s introduction mandatory before Westroot exploration. A normal Chapter 2 transition opens his scene immediately; movement, connected-node clicks, manual inspection, and older saves already inside the hub all route back to the First Westroot Gate until `metBramwell` is set.
- Changed repeat/auto-inspect logic to key off `metBramwell`, repairing the previously possible state where Chapter 3 had started but Bramwell had never been met.

### Future Option To Preserve

- **High-perception ambush discovery:** near an intentionally hidden encounter, an exceptional hidden Perception/Instinct result could reveal its enemy marker and allow a pre-ambush response. Keep normal failures fully hidden. Include this among the options the next time the user asks **“what’s next?”**

### Verification

- `npm.cmd run build` passed; the existing slightly-over-500-KB JavaScript chunk warning remains.
- `npm.cmd run test:rules` passed: 28 tests.
- `npm.cmd run playtest:chapter3` passed: 4 tests.
- Live browser QA confirmed the gate-to-market reveal is continuous and that an attempted first move opens Bramwell without moving the hero past the gate.

## Current Handoff — Chapter 3 Endpoint And Bridge Alignment

Last updated: 2026-07-18

### What Changed

- Inspected `public/saves/stuck ch 3.json`. Its main Chapter 3 flags are fully complete (`witnessStoneSequenceSolved`, `willowCargoExposed`, `westrootTrustEarned`, and `chapterThreeClear`), so the silent hub was the current prototype endpoint rather than a blocked main quest.
- Found one unfinished optional thread in that save: Auntie Lume and the Rootbread Promise. The persistent objective now explains that Chapter 4 is not playable yet and gives the exact optional route through Rootmarket to the sealed hatch.
- Added the same endpoint explanation to the final Mossgarden scene and changed its closing action to **Finish Chapter 3 for now**, avoiding a button that implies the westward Chapter 4 route is already playable.
- Corrected the Westroot entrance geometry after live comparison with the painted map. The route descends from the gate, crosses the lower wooden bridge, and rises into the open Rootmarket plaza. Rootmarket is no longer positioned inside its awning, and the Mossgarden branch skirts the hut instead of crossing it.
- Preserved one-time walk-over behavior: completed landmark scenes do not repeatedly interrupt movement, but manual **Inspect** still opens their review dialogue.
- Made Rootmarket the deliberate exception while Auntie Lume is still unmet: walking onto the market automatically opens its choices until the Rootbread lead has been introduced, then later walk-throughs remain quiet.

### Verification

- `npm.cmd run build` passed; the existing slightly-over-500-KB JavaScript chunk warning remains.
- `npm.cmd run test:rules` passed: 28 tests.
- `npm.cmd run playtest:chapter1` passed: 30 tests.
- `npm.cmd run playtest:chapter2` passed: 31 tests.
- `npm.cmd run playtest:chapter3` passed: 5 tests, including the user-provided stuck save.
- `npm.cmd run playtest:smoke` passed: 1 test.
- `npm.cmd run audit:assets` passed: 128 production images scanned within the documented category targets.
- Live disk-load QA confirmed the endpoint guidance and remaining Rootbread thread.
- Live map QA confirmed the hero follows the wooden bridge and adjacent paving; no browser console errors were reported.

## Current Handoff — Chapter 3 Faction Tension And Rootmarket Hub

Last updated: 2026-07-19

### What Changed

- Added an optional pre-bell Split Hall visit where ordinary Stonekin and Mossback residents are already arguing across ancestry lines. It is one-time on walk-through and remains reviewable by inspection.
- Added a mandatory Hold Bell crisis after both Quill and Noma have been heard. The first formal Split Hall debate now occurs before the Witness Stones unlock, so the central conflict cannot be skipped on a clean path.
- Made the First Gate, Rootmarket, and Mossgarden react to the Hold Bell and later investigation state. The final Split Hall scene recalls testimony the player chose to hear during the earlier debate.
- Rebuilt Rootmarket as a location hub with independent choices for Quill, Auntie Lume, ambient market voices, and departure. Character conversations return to the market hub instead of nesting Auntie inside Quill's dialogue.
- Added save flags and migration defaults for the new beats so older completed Chapter 3 saves remain past the new gates.
- Selected and wired `split-hall-hold-debate-scene-v01.webp` for the tense debate only. The full PNG source remains in the source-art tree; the existing resolution scene remains exclusive to the final outcome.
- Added the Rootmarket uneasy-arrival prompt to the Chapter 3 production pack, then selected, optimized, and wired the resulting scene exclusively to the Rootmarket location hub. Quill and Auntie Lume retain their individual portraits inside their conversations.

### Verification

- `npm.cmd run build` passed; the existing over-500-KB main-chunk warning remains.
- `npm.cmd run test:rules` passed: 28 tests.
- `npm.cmd run playtest:chapter1` passed: 30 tests.
- `npm.cmd run playtest:chapter2` passed: 31 tests.
- `npm.cmd run playtest:chapter3` passed: 6 tests.
- `npm.cmd run playtest:smoke` passed: 1 test.
- `npm.cmd run audit:assets -- --limit=10` passed: 130 production images scanned within the documented category targets.
- `git diff --check` passed with normal Windows line-ending warnings only.

## Current Handoff — Chapter 3 Conversation Continuity Pass

Last updated: 2026-07-19

### What Changed

- Audited every playable Chapter 3 dialogue branch for prerequisite knowledge, conversational continuity, repeat behavior, and exit/return flow.
- Removed authorial prompt language from the Rootmarket ambient scene and made listening a one-time action.
- Hid Quill's and Auntie Lume's names until they introduce themselves. Quill's old-road and cargo topics now remain available until asked, without requiring the player to leave and restart the conversation.
- Removed the premature **What is the Rootbread Promise?** choice. Lume must first use the term; the sealed-hatch action appears only after she supplies that concrete lead.
- Made Lume's remaining topics, Noma's three informational questions, and the Rootbread child's two questions persistent within their conversations.
- Delayed the Hold Bell until the player deliberately steps away from Quill or Noma, preventing it from cutting off unanswered topics.
- Stopped Noma's Witness Stones explanation and Mara's first Split Hall conclusion from repeating after every answer.
- Renamed unrevealed map landmarks to **Weathered Stones** and **Sealed Hatch**, and added neutral pre-introduction dialogue for both.
- Updated older-save migration so prior Chapter 3 and Rootbread progress remains compatible with the new knowledge flags.

### Verification

- `npm.cmd run build` passed; the existing over-500-KB main-chunk warning remains.
- `npm.cmd run test:rules` passed: 28 tests.
- `npm.cmd run playtest:chapter3` passed: 8 tests, including explicit early-knowledge boundary coverage.
- `npm.cmd run playtest:chapter1` passed: 30 tests.
- `npm.cmd run playtest:chapter2` passed: 31 tests.
- `npm.cmd run playtest:smoke` passed: 1 test.
- `npm.cmd run audit:assets -- --limit=10` passed: 130 production images scanned within the documented category targets.

## Current Handoff — Westroot Village Visibility, NPC Staging, And Directional Movement

Last updated: 2026-07-20

### What Changed

- Marked Westroot Hub as a fully revealed village map and removed its fog radius, path width, and room reveal masks. Wilderness and dungeon fog behavior is unchanged.
- Re-authored every Westroot Hub movement direction against the painted node coordinates. The opening bridge accepts both **Down** and **Right**; diagonal stretches accept a second visually plausible key only where it cannot steal a junction direction.
- Added a rule-level geometry audit covering every Westroot movement key. Each assigned arrow must point substantially toward its destination, and the existing maximum edge-length guard remains in place.
- Added phase-aware outdoor NPC markers using existing portraits. Bramwell moves from the First Gate to Split Hall and back; Noma moves from Mossgarden to Split Hall, then Witness Stones, and back; the Rootbread child appears at the sealed hatch only while that learned thread is active.
- Kept Quill and Lume inside Rootmarket without redundant outdoor markers. The Cargo Siding enemy marker is now hidden until the Witness Stones open the route, preventing the fully revealed village map from leaking an undiscovered threat.

### Verification

- `npm.cmd run build` passed; the existing over-500-KB main-chunk warning remains.
- `npm.cmd run test:rules` passed: 29 tests.
- `npm.cmd run playtest:chapter1` passed: 30 tests.
- `npm.cmd run playtest:chapter2` passed: 31 tests.
- `npm.cmd run playtest:chapter3` passed: 8 tests.
- `npm.cmd run playtest:smoke` passed: 1 test.
- `git diff --check` passed with normal Windows line-ending warnings only.
- Live browser QA confirmed zero Westroot fog layers, no premature Cargo Siding enemy marker, distinct Bramwell/Noma starting markers, and a first **Down** keypress that reaches the visibly lower bridge node after Bramwell's introduction.

## Current Handoff — Westroot Introductions And Rootmarket Spatial Entry

Last updated: 2026-07-20

### What Changed

- Added Liam's reciprocal party introduction to the existing first dialogue screens with Bramwell, Quill, Lume, and Noma. No extra continue screen was added; each Westroot resident's response instead shows a distinct attitude toward unfamiliar people.
- Split the Rootmarket approach from Rootmarket itself. The plaza path remains a quiet junction in front of the stalls; **Up** enters the market, **Left** climbs toward Mossgarden, and **Right** continues through central Westroot.
- Adjusted the Witness Stones endpoint within its painted water circle so the hero token remains fully visible below the persistent update ribbon, and removed the now-misleading **Up** alias from the final nearly horizontal step.
- Added Chapter 3 assertions for every reciprocal introduction, the quiet market approach, deliberate market entry, and one-time ambient argument. Extended the movement rule test to lock both landmark positions and every key's visual direction.
- Updated the story script and current playtest notes to describe the deliberate market entry and first-meeting trust reactions.

### Verification

- `npm.cmd run build` passed; the existing over-500-KB main-chunk warning remains.
- `npm.cmd run test:rules` passed: 29 tests.
- `npm.cmd run playtest:chapter1` passed: 30 tests.
- `npm.cmd run playtest:chapter2` passed: 31 tests.
- `npm.cmd run playtest:chapter3` passed: 8 tests.
- `npm.cmd run playtest:smoke` passed: 1 test.
- `npm.cmd run audit:assets -- --limit=10` passed: 130 production images scanned within the documented category targets.
- Live browser QA walked every Westroot branch from the First Gate through the market approach/interior, Mossgarden, Witness Stones, Split Hall, Cargo Siding, and sealed hatch. The market, hall, siding, garden, gate, and hatch tokens land on their painted landmarks; the corrected Witness Stones token is fully visible on the pool's lower rim.

## Current Handoff — Illustrated Dialogue And Chapter 3 Consequence Pass

Last updated: 2026-07-21

### What Changed

- Made the condensed responsive art-and-copy layout the default for scene-image dialogues. Desktop places required copy beside the image; phones place copy before a shorter image; actions remain outside the scrolling copy area.
- Preserved full-width art for the Chapter 1 completion, Chapter 2 Westroot threshold handoff, Chapter 3 Split Hall resolution, and Chapter 3 Mossgarden closing. These explicit `stacked` exceptions place their actions after the resolution prose in the same scroll flow.
- Added viewport regression coverage at 1280×720, 1366×768, 430×932, and 390×844, starting with Bramwell's previously affected Westroot opening.
- Replaced the hard-coded battle checkpoint fallback with region-derived labels. Cargo Siding now saves **Checkpoint reached: Westroot**.
- Turned the Cargo ledger clue into a meaningful investigation advantage. Finding the service passage prepares the ambush, grants the opening turn and 4 Guard, and unlocks the runner-capture outcome. All other evidence routes still reach the fight and fail forward through the escape outcome.
- Added a persistent Chapter 3 witnessed record covering the first promise, cargo outcome, Rootbread thread, and testimony heard. It appears in the final Mossgarden scene and remains reviewable in Split Hall.
- Extended the real checked-in level-3 Chapter 3 fixture through the entire Westroot route and actual two-enemy battle. The older boosted Cargo fixture remains only as focused coverage for the unprepared escape branch.

### Verification

- `npm.cmd run build` passed; the existing over-500-KB main-chunk warning remains.
- `npm.cmd run test:rules` passed: 31 tests.
- `npm.cmd run playtest:chapter1` passed: 30 tests.
- `npm.cmd run playtest:chapter2` passed: 31 tests.
- `npm.cmd run playtest:chapter3` passed: 10 tests.
- `npm.cmd run playtest:smoke` passed: 1 test.
- `npm.cmd run audit:assets -- --limit=10` passed: 133 production images scanned within the documented category targets.
- `git diff --check` passed with normal Windows line-ending warnings only.

## Current Handoff — Chapter 2-3 Retrospective And Chapter 4 Process Plan

Last updated: 2026-07-21

Branch: `codex/chapter-3-vertical-slice`

### What Changed

- Added `docs/planning/chapter-4-development-process.md` as the canonical development-process plan for closing Chapter 3 and building Chapter 4.
- Recorded the Chapter 2 and Chapter 3 process retrospective, quantitative evidence, practices to preserve, current structural risks, milestone vocabulary, and scope guardrails.
- Added required Chapter 3 human-signoff and Chapter 4-ready-fixture gates before Chapter 4 implementation.
- Added an interaction-state matrix and a standalone Folded Map graybox gate so Chapter 4's central puzzle is validated before surrounding content and production art.
- Added a prioritized tooling backlog covering verification tiers, reusable Playwright fixtures, stable scene/action test IDs, chapter-contract validation, CI chapter coverage, asset enforcement/dry-run support, and visual map/viewport capture helpers.
- Updated the root README, docs index, refactor roadmap, current-status pickup, and completed post-Chapter 2 hardening plan so they agree on current Chapter 3 status and point to the Chapter 4 process.
- Clarified that no canonical Chapter 3-complete / Chapter 4-ready fixture exists yet. Creating it remains implementation work after Chapter 3 human signoff.

### Verification

- The freshly synced `a6e5fa3` baseline passed `npm.cmd run verify`: 133 assets audited, build green, 31 rules tests, 30 Chapter 1 tests, 31 Chapter 2 tests, 10 Chapter 3 tests, and 1 smoke test.
- After the documentation edits, the changed-document link check passed.
- `npm.cmd run build` passed; the existing slightly-over-500-KB main chunk warning remains.
- `npm.cmd run test:rules` passed: 31 tests.
- `git diff --check` passed with normal Windows line-ending warnings only.

### Canonical Pickup

Use `docs/playtest-notes/2026-07-17-current-status.md` for current game state and `docs/planning/chapter-4-development-process.md` for the next development-process gates. Do not start Chapter 4 content by replaying or extending the user-provided completed save; first create and validate the canonical Chapter 4-ready fixture described in the plan.

## Current Handoff — Witness Stones Civic-Clarity Pass

Last updated: 2026-07-21

Branch: `codex/chapter-3-vertical-slice`

### What Changed

- Reframed the Witness Stones in playable dialogue as Westroot's working civic site for route testimony, warnings, water calls, shelter marks, and named responsibility.
- Replaced Quill's retired-puzzle disclaimer with the sender/witness/responder practice and connected Noma's name tablets to recorded road testimony.
- Made the hold-shutter legible through its public seal, named scope, and Split Hall review instead of narrator assurances about what it is not.
- Connected the closed stone walk directly to the outer shelter's blocked water response before the Hold Bell and in the optional pre-bell hall scene.
- Rewrote Bramwell and Noma's reopening around changed facts: the crate moved under hold and six people missed two water calls. The renewal now shows the community taking up concrete work without sequence or hierarchy disclaimers.
- Replaced the unsupported "Caution is not cowardice" defense with Bramwell's concrete shield rule.
- Added the public-renewal scene replacement to Chapter 3 release-candidate closeout and wrote the v03 art brief. The current v02 asset remains wired until that later art pass.

### Verification

- `npm.cmd run build` passed; the existing over-500-KB main-chunk warning remains.
- `npm.cmd run test:rules` passed: 31 tests.
- `npm.cmd run playtest:chapter3` passed: 10 tests.
- `git diff --check` passed with normal Windows line-ending warnings only.

## Current Handoff — Chapter 3 Story-Clarity Audit

Last updated: 2026-07-21

Branch: `codex/chapter-3-vertical-slice`

### What Was Discovered

- Repeated human playthrough still requires unsupported inference about Lio's route, the Rootbread hatch, the counterfeit crate, Westroot's recent openings, and the final relationship with Bramblecross.
- The chapter currently conflates historical withdrawal, normal hidden operation, the Briar breach, the limited Willow hold, the Hold Bell lockdown, the Witness Stone reopening, and the final compact under generic open/closed language.
- The current Rootbread completion does not dramatize an action that keeps the promise, and no physical transfer mechanism explains how food or Lio's string crossed a sealed hatch.
- The cargo evidence can reasonably imply that Lio was physically inside the crate even though the likely intended meaning is that the Briar Crown processed him as freight while moving him beside the shipment.
- The existing story bible does not settle the historical event that removed Westroot from public maps, so the missing explanation cannot be repaired honestly through dialogue alone.

### Durable Discussion Record

Use `docs/story/chapter-3-story-clarity-audit.md` for the full continuity audit, proposed coherent backstory, plain-language timeline, unresolved story decisions, and recommended revision process.

The proposal is deliberately marked non-canonical. Resume by approving or revising its eight story decisions, then create the route diagram and player-knowledge ladder before performing another playable-text pass.

## Current Handoff — Chapter 3 Story-Foundation Artifacts

Last updated: 2026-07-22

Branch: `codex/chapter-3-vertical-slice`

### What Changed

- Created `docs/story/chapter-3-story-truth.md` as the compact factual foundation for Westroot's history, the Briar convoy, Lio's movement, the counterfeit crate, the Rootbread action, and the two distinct reopening decisions.
- Created `docs/story/chapter-3-route-diagram.md` with a Mermaid physical-continuity diagram and explicit route/boundary rules for the First Gate, Cargo Siding, rotating provision cupboard, outer shelter, Lower West Gate, and Underway.
- Created `docs/story/chapter-3-three-day-timeline.md` to separate the false convoy, Willow hold, missed water calls, unscheduled party arrival, Hold Bell lockdown, witnessed investigation, and final compact.
- Created `docs/story/chapter-3-player-knowledge-contract.md` to assign every foundational fact to its earliest required scene, protect optional-content boundaries, and define an end-of-chapter comprehension check.
- Cross-linked the package from the clarity audit, documentation index, and current-status pickup.

### Scope

These are working story-development artifacts. No playable dialogue, flags, quest behavior, or artwork changed in this pass. Review the factual choices before using the package to write the short-prose version or update the canonical script/runtime.

## Current Handoff — Rootbread Transfer-Checkpoint Correction

Last updated: 2026-07-22

Branch: `codex/chapter-3-vertical-slice`

### What Changed

- Removed the proposed sealed service hatch and rotating provision cupboard from all four Chapter 3 story-foundation artifacts.
- Placed the Rootbread event at Westroot's ordinary Transfer Checkpoint on the broad inner landing of the First Gate. Lio receives the routine tray while the false Willow account is checked and returns his blue-thread knot on the cup.
- Made the player's optional side-thread action a deliberate return to that checkpoint: hear the child's account, let Mara identify the cup, and restock the tray for the next traveler.
- Recorded the outcome as **The Rootbread Promise reached Lio** rather than claiming the player retroactively kept it.
- Kept the checkpoint as a sub-location of the existing First Gate map landmark. A temporary child marker supplies the later interaction; the current sealed-hatch landmark should be retired when playable text and map wiring are revised.

### Scope

This pass updates only the working story-foundation package and its handoff. Runtime text, map nodes, tests, current artwork, and canonical story script remain unchanged pending approval of the full foundation.

## Current Handoff — Realm History And Government Workshop

Last updated: 2026-07-23

Branch: `codex/chapter-3-vertical-slice`

### What Changed

- Created `docs/story/realm-history-and-government-workshop.md` as a non-canonical foundation for the country around Chapters 1–5.
- Proposed a chartered road monarchy in which the Crown handles cross-boundary responsibilities while villages, charter towns, and road-commons retain accountable local governments.
- Defined how Elder Brynn, Mayor Anwen, Hollis, Enna, Bramwell, Noma, Split Hall, and the royal family can belong to one political system.
- Added a minimal two-hundred-year historical spine, four neighboring powers, an approach to relations among ancestries, ten selectable historical modules, and four possible cosmic explanations for the living Briar mark.
- Recommended modules 2, 3, 7, and 10 as the strongest starting bundle: the Fostered Heir, Great Lantern Works, Candle Night, and the Great Survey.
- Recommended broken-oath ecology as the cosmic foundation, with the possibility that a long-fed magical pattern may be becoming aware.
- Corrected the Chapter 3 foundation package so Westroot is a western junction from Bramblecross's perspective, withdrew from routine contact with all surface partners rather than Bramblecross alone, and chooses Bramblecross as its first restored contact because the party supplies named people and verifiable records.

### Scope

The realm document is a workshop for review, not canonical story truth. The working names `Alderreach`, `Lanthorne`, and the neighboring countries have not been added to playable dialogue. No runtime, map, test, or artwork changes were made.

## Current Handoff — Realm Workshop Second Review

Last updated: 2026-07-23

Branch: `codex/chapter-3-vertical-slice`

### What Changed

- Revised the political model into a feudal-adjacent ladder of nested charter obligations: villages support towns, towns support regional seats, and regional seats support the Crown.
- Placed Hearthhollow within Bramblecross's rural jurisdiction. Elder Brynn governs ordinary village life, while Mayor Anwen and the Watch are Hearthhollow's next lawful protectors when a danger crosses the village boundary.
- Defined the Rainroot frontier as administratively distant from the Crown but strongly attached to its symbolic legitimacy, explaining why rare apparent royal orders carry weight and are difficult to verify.
- Integrated a provisional two-hundred-year chronology built around a first Veyran invasion, the Lantern Compact and Fostered Heir, the Great Lantern Works, the Western Boundary War, Emberling-heavy Rainroot refugee movement, the Long Fever, Westroot's sixty-year withdrawal, the ten-year Great Survey, the Sea-Peace Marriage, and Elowen's current inquiry.
- Made the Great Survey an exceptionally competent first national mapping project. Westroot is absent because it had already hidden for roughly thirty years and could not be verified, not because surveyors deliberately erased it or performed careless work.
- Expanded the Cairn Cantons as the primary Stonekin and Cloudling homeland, with most Cloudlings remaining in relatively isolated high settlements.
- Removed the recommended cosmic or conscious-road premise. The Lantern Road is civic infrastructure that may contain individual crafted magical tools but has no required will, moral judgment, or living oath ecology.
- Defined the Briar Crown as a domestic authoritarian movement that manufactures failures in order to suspend the charter system and install an emergency Protectorate. It admires Veyran coordination, may receive limited covert foreign support, but is not simply a Veyran creation.
- Replaced the proposed living-mark Chapter 5 escalation with a political escalation: evidence that a real government office, seal matrix, survey archive, contractor, or royal courier channel has been compromised.

### Scope

Only the non-canonical realm workshop and its documentation pointers changed in this review. The Chapter 3 foundation still carries the earlier twenty-five-year withdrawal and non-plague cause until the Long Fever model is explicitly approved for that package. No playable text, runtime behavior, tests, maps, or artwork changed.

## Current Handoff — Realm Workshop Third Review

Last updated: 2026-07-24

Branch: `codex/chapter-3-vertical-slice`

### What Changed

- Moved `Lanthorne` from the national capital to the Rainroot regional city above Bramblecross. Proposed `Hearthward` as a warmer Hearthvale name for Alderreach's national capital.
- Added the Saltwake War as a layered southern conflict: rival Ember Coast princes hire island captains, seasonal raiding becomes occupation, and the Emberling-majority Cinder Vale breaks apart amid resistance, collaboration, and competing claims.
- Replaced the western-war origin for most Emberling refugees with the Cinder Vale diaspora, while retaining smaller western displacement from the Veyran boundary change.
- Separated that migration from Witherdeath by more than fifty years. Witherdeath lasts about two years, devastates Alderreach and Veyrun alike, and has no credible connection to the Cinder Vale refugees.
- Changed Westroot's outbreak cause from a false health pass to ordinary travel through a checkpoint that had no health checks or sanitation. The strict-order faction then combines prudent washing, inspection, airing, cargo separation, and observation with an overbroad permanent isolation policy.
- Updated all four Chapter 3 story-foundation artifacts with the sixty-year Witherdeath history and visible checkpoint sanitation. This remains documentation only; playable dialogue and map art have not changed.
- Confirmed the queen as a human of Sunreach heritage and an Ember Coast princess who married the current king while he was still a prince. She is an established royal power broker and a target of domestic resentment.
- Established a post-Survey Royal Progress every five years. The current journey is Elowen's first independent Progress as heir apparent.
- Developed Moonmark performing companies as musicians, storytellers, illusionists, minor magicians, oral historians, and news carriers. Added a royal Moonmark `Counselor of Songs` whose access draws political suspicion.
- Recast the Briar Crown leadership. A powerful Hearthvale claimant, once the prince's expected domestic match and genuine love, leads or patronizes the Crownward League and intends to become Protector and then queen regnant. A Deputy Roadwarden or Survey official serves as the operational architect rather than the ultimate villain.

### Canonical Story-Bible Reconciliation

- Updated the Chapters 2–5 story bible so the Lantern Road is civic infrastructure with individual crafted mechanisms rather than a conscious or cosmic system.
- Replaced the living-mark Chapter 5 escalation with evidence that genuine Roadwarden, Survey, seal, contractor, or council access supports the Briar Crown above Bracken's cell.
- Added the Crownward League, the old Hearthvale claimant and former royal match, and the Deputy Roadwarden/Survey operator to the faction's long-term direction.
- Updated the royal family direction with the coastal Sunreach queen, Moonmark Counselor of Songs, Elowen as heir apparent, and her first independent five-year Royal Progress.
- Reframed keeper-designed route puzzles and wards so their consequences come from authored mechanisms rather than a road that judges players.

### Scope

The realm workshop, Chapter 3 foundation documents, and the canonical Chapters 2–5 story bible changed. No runtime, test, map wiring, or artwork files changed.

## Current Handoff — Great Survey Map And Historical Integration Audit

Last updated: 2026-07-24

Branch: `codex/chapter-3-vertical-slice`

### What Changed

- Generated, corrected, visually inspected, and selected `assets/reference/source-art/assets/maps/great-survey-of-alderreach-v03.png`, a 1536×1024 political map of Alderreach and the surrounding known states. V01–V02 remain preserved as superseded compositions.
- Framed the object as a competent Great Survey copy with Westroot added later in graphite after Chapter 3, rather than an omniscient map or evidence that the original surveyors knew and erased Westroot.
- Revised the physical geography so Alderreach's regions emerge from watersheds, climate, a central river basin, northern lake country, and a southern escarpment rather than four stark political color blocks.
- Recast the Veyran frontier as a contested river march with braided channels and competing treaty lines. Bramblecross, Hearthhollow, and underground Westroot remain within the broader Rainroot interior.
- Reduced the city and castle symbols throughout the map, particularly in Mereward and Cinder Vale.
- Saved the exact reusable generation and correction prompts, geographic rules, map timing, and proposed story uses in `docs/art/prompts/great-survey-world-map.md`.
- Registered the reference source in `docs/art/asset-manifest.md`. It remains outside the production asset set and must receive an optimized derivative before runtime import.
- Reviewed the playable Chapter 1–3 sources, canonical scripts, Chapters 4–5 story bible, runtime story-plan constants, and art direction against the new realm foundation.
- Created `docs/story/historical-backdrop-integration-audit.md` with chapter-by-chapter, low-exposition insertion points and a recommended work order.

### Main Audit Findings

- The most important story work remains the approved Chapter 3 clarity rewrite: Transfer Checkpoint, Lio beside rather than inside the crate, scoped holds/reopenings, and the explicit first restored Bramblecross compact.
- Chapters 1–3 still contain extensive literal language that makes the road, roots, stones, and hill listen, remember, speak, decide, or judge. The Chapter 4–5 plan and art direction contain related stale cosmic assumptions.
- The Great Survey is the strongest recurring evidence object: official map and older courier marks disagree in Chapter 2; Westroot is penciled in after Chapter 3; Survey overlays become a Chapter 4 mechanism.
- Elowen's first independent Royal Progress should make forged orders in her name plausible in Chapter 4.
- A lawful Crownward broadside beside a secret Briar instruction can reveal the distinction between legitimate centralizing politics and the faction's manufactured crisis.
- Chapter 5 should end on genuine government-office access above Bracken's cell, not a living mark or cosmic awakening.

### Verification

- The selected v03 map was verified at 1536×1024, 3,586,319 bytes.
- `npm.cmd run audit:assets -- --limit=10` passed with 133 production images; the new reference source is correctly excluded.
- `git diff --check` passed with Windows line-ending warnings only.

### Scope

No runtime dialogue, story flags, map wiring, tests, or production assets changed. The new political map is a reference source, and the audit is the implementation brief for the later focused prose pass.

### Resume Here

The ordered implementation checklist is in `docs/playtest-notes/2026-07-17-current-status.md` under **Next Session — Worldbuilding Implementation Order**.

Begin with Chapter 3 only. Treat `docs/story/chapter-3-player-knowledge-contract.md` as the acceptance contract: Transfer Checkpoint, scheduled convoy versus unscheduled party arrival, Rootbread return interaction, Lio beside rather than inside the crate, scoped holds/reopenings, explicit Bramblecross compact, and Quill carrying the first warning outward. Complete its replacement art and human comprehension playthrough before the non-cosmic pass or Great Survey runtime integration. Do not begin Chapter 4 while those closeout requirements remain open.

## Current Handoff — Chapter 4 Rootwater And Underway Wildlife

Last updated: 2026-09-01

- Raised the accepted artwork-shaped Rootwater river reveal slightly, from `0.52` to `0.48` darkness opacity, without reintroducing a colored overlay.
- Made the Rootwater approach and bridge dialogues one-shot on backtracking.
- Added a required, non-Briar wildlife encounter before the Posted Detour: two Tunnel Rats and one Root Gnawer, with a blocking route state, quest step, reward, save migration, map token, and battle integration.
- Generated and integrated production art for both wildlife types. The selected Root Gnawer is staged only among ancient roots and fitted stone, with no river or physical lantern.
- Recorded the implementation and Chapters 1–3 wildlife audit in `docs/playtest-notes/2026-09-01-chapter-4-rootwater-and-wildlife.md`; recorded exact built-in ImageGen prompts in `docs/art/prompts/chapter-4-underway-wildlife.md`.
- Build, 50 rules tests, 14 Chapter 4 playtests, and the 172-image asset audit pass. Live browser QA confirmed the three-card battle layout and both production portraits.

## Current Handoff — Great Survey V04 Named Political Geography

Last updated: 2026-07-26

Branch: `codex/chapter-3-vertical-slice`

### What Changed

- Selected `assets/reference/source-art/assets/maps/great-survey-of-alderreach-v04.png` as the current full-resolution reference map. V01–V03 remain preserved as superseded compositions.
- Reworked Veyrun immediately west of the disputed march into a settled river valley comparable to Rainroot. More regular fields, planned roads, and controlled crossings now distinguish its centralized government without giving it an implausibly different biome.
- Extended the Sunreach escarpment across most of the southern international boundary. Rivers descend through visible waterfall gorges, and a small number of switchback passes explain trade and defense between Alderreach and the Ember Coast.
- Recast Cinder Vale as a natural river valley centered on the ordinary civic city of Valehaven. Glassmaking and metalworking remain historical and economic facts, but the map no longer represents the region with factory or furnace imagery.
- Replaced oversized city and castle miniatures with a restrained survey hierarchy for national capitals, regional or council seats, cities and towns, and fortresses.
- Added the approved map names and placements: Hearthward, Lanthorne, Bellwater, Saffron Gate, Kestovar, Cairnmeet, Sevenbridge, Tideglass, Coravene, Whiteharbor, Valehaven, and Riverwatch.
- Established Coravene as the queen's Ember Coast principality, Whiteharbor as its capital, Tideglass as the Sea Council port, Cairnmeet as a conclave seat rather than a dominating capital, and Sevenbridge as the Mereward council seat.
- Corrected Saffron Gate after the first v04 generation so it sits on the Sunreach plateau at a major escarpment pass rather than in the coastal lowlands.
- Saved the exact v04 image-edit and Saffron Gate correction prompts in `docs/art/prompts/great-survey-world-map.md`.
- Updated the realm workshop, current-status pickup, and asset manifest to use v04 and the approved place names.

### Verification

- The selected v04 map is 1536×1024, 3,569,406 bytes, SHA-256 `14D20C1C3D42F561A2BA8E52E3995F38AA95BC4A6A3EBCB2A24E9A8AC14B9D05`.
- The full-size PNG remains a reference source and is excluded from production runtime assets.

### Scope

No playable dialogue, story flags, runtime map wiring, tests, or optimized production assets changed. The Great Survey remains reference-only until the planned post-Chapter-3 integration pass.

## Current Handoff — Great Survey V05 Ember Coast Correction

Last updated: 2026-07-26

Branch: `codex/chapter-3-vertical-slice`

### What Changed

- Selected `assets/reference/source-art/assets/maps/great-survey-of-alderreach-v05.png` as the current full-resolution reference map. V01–V04 remain preserved as superseded compositions.
- Rebuilt the southern third so the Ember Coast Principalities occupy a broad mainland shelf below Sunreach's waterfall escarpment.
- Moved Coravene and its capital, Whiteharbor, onto the mainland Ember Coast. Moved Tideglass onto the mainland as the shared Sea Council port.
- Reduced the Saltwake Isles to a clearly separate offshore chain with no Coraveni or Sea Council labels.
- Kept Cinder Vale and Valehaven on the eastern mainland without industrial skyline imagery.
- Replaced the ambiguous settlement markers with a clear hierarchy: stars for Alderreach and Veyrun's national capitals, diamonds for provincial or district capitals, hexagons for council or conclave seats, dots for cities and towns, and squares for fortresses.
- Saved the exact built-in image-editing prompt in `docs/art/prompts/great-survey-world-map.md` and updated the realm workshop, current-status pickup, and asset manifest.

### Verification

- The selected v05 map is 1536×1024, 3,520,564 bytes, SHA-256 `D64E8A0453B0E84BD16825056EC295B9845A7D63B7C2C592B79116AE452FD022`.
- The full-size PNG remains a reference source and is excluded from production runtime assets.

### Scope

No playable dialogue, story flags, runtime map wiring, tests, or optimized production assets changed. The Great Survey remains reference-only until the planned post-Chapter-3 integration pass.

## Current Handoff — Chapter 3 Player-Knowledge Contract Implementation

Last updated: 2026-07-27

Branch: `codex/chapter-3-vertical-slice`

### What Changed

- Implemented `docs/story/chapter-3-player-knowledge-contract.md` across the canonical script, runtime dialogue, objectives, quest copy, flags, map interaction, and Chapter 3 tests.
- Established the First Gate Transfer Checkpoint and its sanitation/account routine on arrival.
- Distinguished the scheduled Willow convoy three nights earlier from the party's unscheduled phrase-lock opening.
- Moved the Rootbread interaction from the retired sealed hatch to the checkpoint. The player must learn both the courier's condition and why the handlers accepted the ordinary tray before Mara can identify Lio's knot and the player can restock the tray.
- Put the required Witherdeath history, exact Hold Bell scope, Witness Stone signal/answer and limited reopening, Lio's movement beside rather than inside the crate, and the limits of the available inside evidence on the required path.
- Made Split Hall establish Westroot's first restored compact with Bramblecross: guarded and sanitized entry, named witnesses and contacts, resumed warnings, and Quill physically carrying the first warning outward.
- Replaced the Rootbread scene with `assets/scenes/rootbread-transfer-checkpoint-scene-v01.webp`; preserved its generated source and the former sealed-hatch scene under the reference-art structure.
- Completed the Witness Stones public-renewal art with `assets/scenes/witness-stones-public-renewal-scene-v03.webp`, preserving the four established symbols while showing Bramwell and Noma open the hold, Quill record the order, and mixed neighbors take responsibility. V02 is preserved under reference alternates.
- Retired the `rootbread_hatch` tile and moved the temporary Rootbread-child marker to the First Gate landing without changing the Westroot navigation graph.

### Verification

- Build, rules, Chapter 1, Chapter 2, Chapter 3, smoke, asset audit, and `git diff --check` pass.
- The Chapter 3 golden path asserts every required knowledge-contract fact, the two-question Rootbread gate, the reached-Lio completion, the disappearing child marker, and the repeatable checkpoint record.
- Desktop and 390×844 phone browser QA confirm the new scene, responsive layout, question gating, and final restock action.
- Browser console inspection found only the pre-existing missing `favicon.ico` request.

### Scope

This pass did not begin the broader non-cosmic language cleanup, Great Survey runtime integration, or Chapter 4 implementation.

### Resume Here

Run a fresh human comprehension playthrough of Chapter 3. If the physical route and political decision read cleanly without explanation, begin Priority 2, the bounded non-cosmic consistency pass. Keep Chapter 4 gated until that closeout decision.
