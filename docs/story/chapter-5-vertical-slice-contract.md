# Chapter 5 Vertical-Slice Contract

Date: 2026-09-05

Status: full schematic greybox implemented on 2026-10-15; the owner approved artwork readiness on 2026-11-13 after the continued playtest and balance corrections. Bracken loot and court recovery are implemented. The accepted approach/rescue paintings are [integrated on 2026-11-18](../art/chapter-5-painted-map-integration.md), with measured node movement, additive saved waypoints and the existing progression gates. Remaining map production and [room/long-narrative scene art](../art/chapter-5-scene-art-plan.md) precede the uninterrupted illustrated human playthrough. See [the full-greybox record](../playtest-notes/2026-10-15-chapter-5-full-greybox.md) and [current handoff](../codex-handoff.md).

**November 13 owner follow-ups implemented:** Bracken's Sabre is a once-only route-table pickup after Lio is rescued. After all four present prisoners gather, an explicit service-court rest restores the hero and recruited active companion to full HP and is required before departure. See [the final specs and legacy-save behavior](../planning/chapter-5-planning-decisions.md#bracken-loot-and-court-recovery--implemented-november-13). The earlier no-major-weapon restriction is superseded. The rescue-room floor is ordinary uneven stone; no rails, brass floor strips or built-in cart route lead to the steps. Guide light reveals footing, the step edge and brake.

**November 19 personnel direction:** Bracken and his elite Thornseal detail are **Hearthvale humans**; ordinary local guards are **Rainroot humans**. This is a canonical casting/art distinction, with individual variation and identities preserved across duty changes. The reused `thornseal_guard` combat template does not imply one ancestry or portrait for every encounter. Preserve all existing roster/removal mechanics when later binding the correct art. See [the owner decision](../planning/chapter-5-planning-decisions.md#bracken-and-guard-heritages--owner-decision-november-19).

**November 20 navigation refinement:** ordinary open scenes no longer require a Back action. Movement itself acknowledges the scene and applies existing departure consequences, preserving scene history and quiet revisits. Maps/direction controls remain usable from ordinary narration on phones and desktop. Explicit opening, stealth/investigator, first-sight, pending-battle and rescue choices retain their locks; other departure/return gates remain in their existing transition functions. See [the direct-movement record](../playtest-notes/2026-11-20-chapter-5-direct-movement.md).

## Authority And Scope

The owner accepted the story and play decisions in [Chapter 5 Planning Decisions](../planning/chapter-5-planning-decisions.md) on September 5. This contract consolidates those decisions and supplies bounded implementation defaults. It does not require another planning questionnaire.

- `src/story/chapter5.ts` owns typed entry requirements, planned rooms, evidence, signal codes, skill-check defaults, and stable scene IDs.
- `src/story/chapter5Narrative.ts` owns the playable slice's room and action prose, state-aware revisits, alert presentation, and specific companion reactions.
- `src/game/chapter5.ts` owns executable readiness, infiltration consequences, boss-profile derivation, carriage steps, and departure/completion validation.
- `tests/chapter5-contract.rules.spec.ts` exercises those rules through the standard rules gate.
- `BriarholdState` is now persisted inside the versioned `SavePayload.chapter5` interaction block in `src/game/chapter5Runtime.ts`. `Chapter5Outcome` is derived from the persisted aftermath state in `chapter5Progress.ts`; the expanded browser suite exercises the full playable route.

The complete schematic Chapter 5 greybox is playable from **Begin Chapter 5 Playtest**, the captured Relay ledger, and existing Chapter 5 checkpoints. The endpoint is Enna’s private Bramblecross case wall. `chapter5Aftermath.ts` supplies the new descriptive prose and companion beats. Production art remains a separate milestone.

## Chapter Promise And Boundaries

The player rescues Lio and every captive still at Briarhold, defeats Bracken's local command, and returns to Bramblecross with original evidence proving genuine institutional access. Bracken escapes wounded because the heroes stop Lio's transfer carriage. The rescue succeeds; the conspiracy remains active.

The final meeting points toward the transferred route examiner and Elowen's coming public hearing in Lanthorne. Elowen remains free on her Royal Progress. The chapter does not identify the senior insider, expose every cell, awaken a symbol, or turn the road into a conscious judge.

Mara and Lio have no battle turns and are never enemy targets. Lio remains a recovering story companion after rescue. The selected Rowan, Tilda, or Moss remains the combat companion. Bramwell, Noma, and Tasmine remain at the Lower Gate; Quill waits in Bramblecross.

## Entry Save And Knowledge

Canonical fixture: `public/saves/chapter-4-complete.json`.

- Open on `play`, Chapter 5, at `briarRelayPost` node `(4,1)`, the captured transfer ledger.
- Chapters 1–4 are complete, Mara has joined, Lio's message and the Royal Progress comparison are known, and the Briarhold lead is recorded.
- Lio's Courier Knot is carried. The Folded Map Scrap is canonical fixture inventory but is not a Chapter 5 entry gate.
- Rootbread, the deferred Chapter 4 porter, Tasmine's purchases, the keeper cache, and optional signal-rig inspection are never required.
- The same night continues. The ledger's before-dawn transfer threat is real; there is no overnight rest between chapters.
- The opening restates what the party knows without supplying wing solutions, prisoner identities, or the examiner's fate early.

The fixture is curated from the Chapter 3-complete fixture and the accepted Chapter 4 mapped-road route; it is not represented as an export of the owner's save. It uses the wildlife, ordinary junction, and Relay rewards: 62 hero XP and 36 gold. From level 3 / 86 XP this gives level 4 / 33 XP and 114 gold, with the Resolve growth choice and +4 maximum HP. Equipment remains the earlier fixture's equipment; no smithy purchase is assumed. Remaining consumables and injured HP are a modest review loadout, not a combat balance guarantee. The companion remains Rowan at level 2. The overlook supplies the planned bounded recovery.

Readiness is checked after the existing disk-save migration. The strict fixture validator checks its exact ledger placement; general entry prerequisites do not require every legitimate player's save to occupy that one node. The canonical party includes Rowan, but absent/downed-companion saves must remain loadable and cannot lose the critical path. No companion may be silently recruited by migration.

## Required Route

1. Depart the captured Relay and cross the nighttime ridge on the Outer Approach map.
2. Reach the concealed roadworkers' overlook. Survey the gate, guard activity, and runoff evidence. Allow one full-HP first-aid recovery for the hero and active companion, equipment management, and a checkpoint. No item refill or shop.
3. Physically approach the culvert, receiving gate, or guards. Show the consequence immediately before commitment.
4. Enter the hub's shadowed landing. Establish all three wings and the locked, guarded inner door.
5. Investigate the wings in the player's chosen order, or openly fight through the inner-door detail.
6. Pass the mandatory inspection grille on every route. Lio copies deliberately wrong shorthand while working at the carriage mechanism. Mara and Lio recognize each other silently.
7. Fight Bracken and the alert-dependent supports at the Crown Table. Mara shelters visibly behind the substantial entrance console.
8. When the confrontation is won, Bracken releases the transfer carriage and opens the westbound shutter. Mara warns Lio; Lio jams the mechanism; the hero and companion stop it. Bracken escapes wounded through a narrow personnel passage with his master routing cipher.
9. Give Mara and Lio an immediate brief reunion. Lio redirects the party toward the other prisoners.
10. Release the adjoining cells and collect any prisoner or original evidence bypassed earlier. Only after everyone is safe give the siblings their fuller exchange and the examiner's account.
11. Leave as dawn breaks. Compress a long eastbound wilderness journey through one short map.
12. Meet the woodsman, hear his limited public impression of Elowen, and learn about the tusker hollow. Choose the longer safe detour or fight two territorial Rainroot tuskers. Both routes reconverge before the final traveling conversation.
13. Receive the modest public Bramblecross homecoming, then attend the private evidence meeting with Enna, Hollis, Mayor Anwen, and Quill.
14. End at Enna's case wall with the Lanthorne lead. Lio says, “He is still out there.” Mara answers, “So are we.” Enna supplies the final deduction.

## Entry And Alert Matrix

| Choice or event | Outcome | Continued route |
|---|---|---|
| Follow runoff and workshop debris to the culvert; try lifting its grate (Might DC 12) | Success opens quiet entry; failure wedges the grate shut | Success: climb through the court hatch and walk to the service landing; failure: return to the receiving gate |
| Slip through the receiving gate using Precision or Heart | Success: Quiet; failure: Suspicious | Hub in either case |
| Attack receiving guards | Alerted, declared before combat | Hub after victory |
| Open the guide lamp while guards hold the inner post | Amber light exposes the party on the signal stair; Alerted | Direct route remains playable; restored light still helps |
| Divert the detail or clear its post before opening the guide lamp | Passages become lit; preserve current alert | Continue with a visible route and the existing lamp benefits |
| Leave the guide lamp shuttered | Preserve shadow and current alert | Continue in darkness, or revisit the lamp later |
| Recall guards to their post after lighting the passages | Returning guards see the party at the illuminated signal stair; Alerted | No extra investigator, personnel, or repeat reward |
| First meaningless lantern transmission | Lone guard approaches; response must resolve | Hide, open assault, or harder silent ambush |
| Hide successfully | Suspicious; guard remains | Resume infiltration |
| Silent ambush succeeds | Suspicious; one guard removed nonlethally | Resume infiltration with reduced later guard presence |
| Hide or silent ambush fails | Alerted | Direct route remains available |
| Prepare direct assault against investigating guard | Alerted; guard removed after the fight | No inner key awarded |
| Second meaningless transmission | Alerted; no second lone checker | Direct route remains available |
| Command Center Recall | Alerted; guards move toward command | Direct route remains available |
| Front Gate Alert at Quiet/Suspicious | Inner detail leaves to inspect receiving approach | Spare key can open inner door |
| Front Gate Alert at Alerted | Experienced guards ignore the diversion | Wings still offer evidence and boss/rescue benefits |
| Attack inner-door detail | Alerted before combat; take duty key on victory | Inner door opens without wing prerequisites |

Alert only rises: Quiet → Suspicious → Alerted. Moving rooms, waiting, loading a checkpoint, or revisiting a choice never lowers it. No timer, real-time guard simulation, instant infiltration failure, or permanent Lio-loss state is introduced.

The owner's October 18 culvert revision replaces guaranteed access with one **Might DC 12** attempt to lift the sunken grate. Runoff still reveals the entrance without a discovery check. Show the rusted hinge, trapped corner, and wet footing before the attempt. Save the full result as `checks.culvert`: success props the grate open and reveals a separate crawl-through action; failure wedges it across the opening and leaves the party outside. Back, revisits, and reload preserve either outcome without another roll. The quiet attempt changes no alert, HP, supplies, or rewards. The receiving gate's checks and declared assault remain available after failure. Legacy saves already inside retain their earned access without an invented grate check.

The direct key-taking fight, explicit assault responses, second invalid signal, and command recall always produce Alerted. Rowan's one containment opportunity must be a separate authored wing confrontation; it cannot override these declared consequences.

## Wing Dependencies And Personnel

| Wing | Immediate discovery | Intervention and later effect |
|---|---|---|
| False Ledger Room | Observe a cuffed captive and records officer from cover; chart and drawer details are visible only after reaching the desk | A distraction creates an opening for a Precision DC 12 ambush/restraint check. Success stays quiet; a miss lets him cry out before being secured, raising awareness one level. Then reach the desk and release the clerk, earning her spare-key clue. Mara still needs the workshop shim for the drawer. Officer combat and full paper preservation remain graybox work. |
| Thornseal Workshop | Observe the supervisor and cuffed laborer from behind the cooling rack; small tools and mechanism fittings are hidden until bench access | Warning him buys one visit to the bench through a spoiled-batch/quenching-trough diversion. On departure she returns to work with him still captive. Conscious Rowan containment, open combat, or post-Lio surrender secure her; a separate cuff-key action rescues Orren Pike. Only at the bench discover the shim, brace-feed coupling, and actual forged notices. |
| Signal tower landing | Both existing stairs reach the dark lower landing. A steep ladder rises through the deck. The bound guide shutter sits over its reflector by the guard stair. | Inspect the guide and swing it open to illuminate the junction and brake linkage. Divert the post first to keep this quiet. |
| Signal deck | The roofed deck has three west-facing signal lanterns, a pane rack and chain, a yard-facing officer and a speaking tube from the Crown Table. | Climb while the officer checks the yard and subdue him before he calls for help on his second turn. Send the diversion from above, then descend to the lamp or guard stair below. |

The drawer's contents are unknown until it opens or the freed clerk explains that she saw the officer place a spare inner-door key inside. This earned clue follows the owner's October 11 spatial-knowledge correction; it does not remove the drawer's tool requirement. The signal chart is fixed, reviewable only after reaching the desk, and never an inventory item or remotely available puzzle answer panel. An early locked-drawer visit does not consume the later shim action. The shim is retained, not consumed on a failed check.

The current Ledger Room sequence is **enter under cover → distract the officer → attempt the ambush/restraint → reach the desk → release the clerk**. The party turns left behind the crates at the south end of the spare desk. The hero approaches the receiving tally along the room side of that desk while Mara stays in cover. The clerk’s cuff and chain are visible from the crates; her name, origin, and key clue are learned when she is freed. A distraction alone leaves him able to return. Back/Escape before restraint resets the opening and leaves alert at least Suspicious; he finds no missing prisoner because desk access and release have not yet occurred. Under the owner's October 12 follow-up, the distracted officer's restraint now uses one **Precision DC 12** check, with the existing conscious-Tilda +2 silent-ambush bonus. Success secures him quietly and preserves awareness. On a miss he cries out before the hero finishes the nonlethal restraint: Quiet becomes Suspicious, Suspicious becomes Alerted, and Alerted stays Alerted. A general alert recalls any diverted guards. Both outcomes secure the officer and permit desk/captive access; the cost of a miss is the lost quiet, not a repeated roll or a blocked rescue. Save the complete roll in `checks.ledgerOfficer`; Back/reload cannot repeat it. Earlier secured-desk saves keep earned access without an invented check. Officer combat and other alternatives remain full-graybox work. The released clerk waits in the pocket behind the spare desk’s crates until group departure; freeing her does not end the chapter.

Workshop knowledge follows the same physical-access rule: enter the screened storage recess when the workers face the press, then observe through the cooling rack. The chained worker is Orren Pike; his name and Bramblecross connection are learned on release. Warning him creates a spoiled-batch diversion to the outer quenching trough. `workshopResolution: "bypassed"` records that one-use attempt and `workshopResolved` permits bench actions for that visit; moving off the node clears bench access while retaining tools, evidence, and feed sabotage. Returning shows the supervisor at work again and Orren still cuffed. Conscious Rowan containment is a coordinated hero/Rowan/Mara seizure, with an interrupted shout, explicit wrist/ankle binding, a cloth gag, and tools moved away. Open combat or post-Lio surrender also secure her. Only a separate cuff-key action sets `porterFreed`. This can happen before the boss, with Orren sheltering behind the rack until group departure, or during cleanup. New `porterAtWorkshop` locates him without adding a fifth present prisoner; older saves already at/opening his former cell or with him freed preserve that cell rescue. Dessa's name, the shim, and the coupling details remain earned at the bench. No invisible countdown limits preparation.

The quiet chain is **discover the records drawer latch → retrieve the workshop shim → open the drawer for the spare key and send Front Gate Alert → inner entrance**. Either room can be visited first. If the party saw the workshop bench before discovering the latch, Mara remembers the shim. After the bench diversion expires, Mara can return from rack cover to retrieve the tool during a press stroke. The player may revisit the chart. The signal diversion stays effective while the player prepares. Another transmitted work code or a general alarm recalls the detail. Once opened, the inner door stays open.

Restoring the guide lamp is a separate physical intervention in the Lantern Hall, available at every alert level. A loose cover conceals its hinge; woody stems have been twisted through it and bound back with thorn cord, wedging the shutter nearly closed. Wear on its old stop shows where it once rested open. Fixed amber glass and a broad brass reflector feed a branching light channel above the signal stair and service junction, with a deeper shaft into the inner room. Before opening it, show the thin leaked stripe at the stair, explain the broader light through that observable route, and let Mara whisper, “Anything the Briars want shut, we probably want open.” She then assesses the actual occupied, diverted, or cleared post. The player can explicitly leave the shutter closed and continue using shadows, retaining the option to return.

Under the owner's latest October 18 choice revision, opening it with an occupied post exposes the party and raises **Alerted** immediately. A diverted or defeated detail, or Bracken's broken command, creates no sighting and preserves awareness. A later signal that brings the detail back to the lit stair also exposes the party; this produces a general alarm rather than a new lone investigator. Guard personnel, invalid-signal counts, and earned removals are retained. The light still reveals the inner room's uneven paving, step edge and true brake rod, with the existing False Order penalty removal and unlit-brake alternative unchanged. The guide lamp remains physically separate from the colored signal shutters; at Alerted, guards still ignore the diversion. Existing `goldChannelUncovered` / `lanternsRestored` flags suffice. Loading an already lit legacy save does not fabricate a past sighting or change its earned alert. The workshop still prevents one Sentry repair.

## Lantern Interaction Defaults For The Spike

Three fixed positions are read **left to right from the operating platform**. Every position has one of each pane available; repeated colors are legal. Four choices at each of three positions make 64 arrangements. Color is dominant, supported by an etched triangle, circle, square, or star and a text label.

| Fixed chart entry | Left | Center | Right | Effect |
|---|---|---|---|---|
| Front Gate Alert | Red / triangle | Amber / star | Blue / circle | Divert inner guards if no general alert |
| Command Center Recall | Red / triangle | Blue / circle | Amber / star | General alert and command preparation |
| Receiving Clear | Green / square | Green / square | Blue / circle | Routine gate-open/receiving acknowledgment; no rescue shortcut |
| Hold Deliveries | Amber / star | Red / triangle | Red / triangle | Workers halt incoming movement; no rescue shortcut |
| Other 60 arrangements | — | — | — | Invalid-signal response |

These exact codes, marks, and two routine-code names are implementation defaults for testing. They may be tuned with the physical interaction, while retaining four real codes, a dangerous recall, a fixed reference, and non-color readability. The routines produce distinct visible room feedback, not invented information about the conspiracy.

Arranging panes has no consequence. Only the explicit shutter-pull transmits. Empty positions disable transmission. Back closes the interface and preserves the arrangement. Pointer and keyboard controls reach identical states. Movement keys cannot also move the hero behind the puzzle. Pending guard response blocks further transmission and room departure until resolved. Repeat responses cannot remove multiple guards or pay repeated rewards.

## Checks And Companion Benefits

The owner's October 18 perspective review applies to prose, map labels/icons, tooltips, accessible names, choices, checklists, and objectives. The formal room names in this contract are development identifiers. Before exploration, use observed landmarks such as upper/lower workroom, narrow stair, and inner chamber. Existing `seenScenes` membership and earned interaction facts establish later names; a changed text fingerprint does not erase that knowledge, and old saves can infer it from earned progress. The hub shows a paper-strewn bench through an upper partition, work sounds below, and the foot of a stair that turns out of sight. The party learns the lower landing by visiting it. From that landing it can hear the inner post and climb to the signal deck above, where the west openings overlook the receiving yard. The party whispers while concealed; ordinary enemy speech, open confrontations, and later safe conversations follow their physical circumstances. Give people names through introductions or readable evidence rather than unexplored UI labels.

Use the existing d20 skill check and derived stats. Under the owner's October 18 presentation revision, advance prose and choice labels describe the physical action without mentioning a skill check, stat, difficulty, or success/failure table. Choosing the action resolves the existing check directly; show roll, stat bonus, DC, and consequence in its result feedback. This applies to the grate, both receiving-gate approaches, officer restraint, investigator concealment/ambush, and unlit brake. Starting DCs are 12 for the Might grate lift, 12 for receiving-gate Precision/Heart, 12 for Instinct concealment, 15 for the investigating guard's Precision silent ambush, 12 for the distracted records officer's Precision restraint, and 12 for identifying the unlit brake. These are implementation values rather than advance player copy. No separate Stealth stat or new animated dice UI is required.

- Rowan can contain one authored wing encounter, protects Mara, and has concise, steady tactical dialogue. Persist the expended benefit.
- Tilda improves concealment and the silent ambush. Initial tuning: +2 to those two checks when conscious. Her humor notices lies and openings without trivializing captivity.
- Moss reveals the culvert earlier and can bypass one root mechanism. His observations must give usable physical information. The complete route remains discoverable without him.
- Absent or downed companions grant no mechanical bonus. The hero supplies required assistance; Mara's safe story role remains intact. Recovery at the overlook may restore the established active companion, including at 0 HP.

Every major movement—approach, hub, wings, first sight, confrontation, rescue, reunion, return, and case wall—needs a specific reaction for each companion in the later manuscript. Do not substitute three names over one generic reaction.

## Boss And Carriage Contract

| Alert at confrontation | Baseline enemy roster |
|---|---|
| Quiet | Bracken Voss + Thornroot Sentry |
| Suspicious | Bracken + Sentry + one Thornseal Guard |
| Alerted | Bracken + Sentry + two Thornseal Guards |

A successful silent ambush subtracts one guard from the applicable roster, with a floor of zero guards. The Sentry is always present. Openly defeating the original door detail does not remove general-alert support: remaining station personnel answer the alarm. Removing the investigating guard in an open fight reduces the earlier door detail; it does not also grant the silent bonus to the boss roster.

Start with the existing enemy-cohesion HP and damage values (Bracken 44, Guard 28, Sentry 32). Guide-lamp restoration changes Bracken's **False Order** Shaken penalty from 2 to 0; illumination makes the joints and changes in level in the paving readable beside his misleading boards. It does not erase his attack damage or every other enemy effect. Before combat, show only Bracken's observable glance and hesitation, the room, and its occupants. Remove the duplicated numerical roster/counterplay paragraph from the introductory scene; combat cards establish the count when the fight begins. Named attacks, penalties, and repair rules belong in combat feedback after an observed action. The disabled workshop linkage prevents the Sentry's one repair opportunity. Initial repair tuning remains one up-to-6-HP restoration; the complete four-enemy battle must be reviewed at real card sizes.

The owner's October 12 follow-up requires a visible workshop payoff. When the feed is disconnected, the Sentry's tug draws its cord away slack at the entrance and leaves an arm-binding gap exposed. After it first takes damage and reaches the normal repair opportunity, combat describes its failed effort to draw a fresh brace while the damaged joint stays split. Mark that opportunity accounted for with the existing repair-used battle field so the failure report appears once. The intact feed heals at the established time; the disconnected feed provides no HP.

The owner's November 13 balance follow-up reduces each attack's flat bonus by **one** for Bracken Voss, the Thornseal Guard, and the Thornroot Sentry. HP remains 44/28/32; dice, Guard, Shaken, bypass, Sentry repair, and all alert-dependent support counts remain intact. This also applies to the Chapter 5 gate/post and officer/sealwright encounters that reuse the guard profile. Tusker and Chapter 1–4 profiles are unchanged. An ordinary-equipment alerted regression covers all four enemies with the lamp closed and the workshop feed intact, defensive Rowan orders, and at most two Healing Fizzpops; it does not inflate stats or replace equipment.

The owner's subsequent exact-checkpoint review found that persistent Guard and early companion collapse still made the alerted encounter too punishing. The accepted scope of the next fix is the **boss fight only**: discard the previous enemy Guard before resolving the next round's defensive actions. New grants still use their full 4/5 values, but protection that is not renewed falls away. This opens the Sentry after the guards' defensive turn and the guards after Bracken's defensive turn, rather than keeping every enemy shielded indefinitely. In this fight Rowan's conscious **Defend Me / Shielding Step** also grants him **4 Guard** after he acts. It does not copy a stronger hero Guard value; existing bypass reduces it, and the minimum damage remains one. Initial enemy initiative grants no free protection before he acts. Other companion commands, missing/downed companions, and non-boss combat retain their existing behavior. UI badges/help and combat feedback identify the temporary shields. No HP, roster, save-shape, reward, or preparation changes accompany this fix.

`tests/fixtures/chapter5-alerted-owner.json` preserves the owner's actual pending-boss export byte-for-byte. Six reproducible replays use that unmodified party, equipment, supplies, and frozen four-enemy profile, with varied dice and targets on both party members. They cover hammer-only attacks and Rootbind on unguarded targets, Rootbread Respite, and healing from the saved pouch. These are sampled viability checks, not a guaranteed win rate or owner acceptance. The earlier constant-0.5 test always targeted Liam and is insufficient evidence of companion survival on its own.

Freeze the selected boss roster and counterplay on battle start. Combat victory must resolve surviving supports as defeated or withdrawing before the rescue takes over; reducing Bracken alone to 0 HP cannot leave an active enemy attacking a rescue overlay. Bracken's defeat is real. He withdraws wounded and leaves with the master routing cipher. Under the owner's November 13 clarity revision, the grille first establishes Lio cuffed to a low wooden cart, a brake beside its seat, and a downhill path through an open doorway to steep stone loading steps. Bracken kicks the brake handle up to send the cart toward those steps, forcing the hero to save Lio instead of catching him. Mara screams and Lio tries to free his wrist. The hero turns toward the cart as Bracken shuts his escape door. Use plain cart/brake/cuff language and short action sentences through this emergency; no extra transfer shutter, siding, or control-system exposition is needed. The loading steps and safe stopping space are required production-map landmarks.

The untimed rescue has three committed steps:

1. **Secure the carriage:** the choice reads **Save Lio — catch the cart**. Mara points out the loose bar; Lio jams the wheel; the hero catches the cart. Conscious Rowan braces his shield against the wheel, Tilda wedges a timber beneath it, or Moss hauls backward. Without active help, the hero braces the cart and leaves one hand free for the brake.
2. **Set the brake:** the choice reads **Pull the brake**. Restored gold light reveals the true brake immediately. Without it, selecting the action resolves the existing Instinct check and shows the result afterward, following the October 18 presentation convention. Failure costs a bounded hero injury and still secures the brake; cap damage so the hero retains at least 1 HP. Neither Lio nor Mara receives damage.
3. **Free Lio:** the choice reads **Open Lio's cuff**. Lift the release pin and let Mara reach him immediately.

Store the current step and resolved check result. Reopening or loading cannot reroll the brake check or apply injury twice. No pursuit/abandon-Lio choice, real-time deadline, or failed input can reverse the rescue.

## Prisoners, Evidence, And Knowledge Order

Exactly five Chapter 4 transfer rows are accounted for:

| Person | Location/outcome | Knowledge boundary |
|---|---|---|
| Lio | Carriage; required rescue | Direct experience of Bracken and the examiner; no senior-insider identity |
| Bramblecross cellar porter | Forced workshop detail; required cuff-key rescue after securing the supervisor | Orren Pike closes a Chapter 1 missing-porter thread; separate from the deferred Chapter 4 optional porter. Old saves already in the cell rescue preserve that layout. |
| Westroot route-record clerk | Forced work in Ledger Room; required rescue | Authenticates genuine office stock and internal handling marks; does not know the hierarchy |
| Rainroot road warden | Adjoining cells; required rescue | Saw traffic on officially closed roads; identifies the initial western transfer route |
| Royal Progress route examiner | Already transferred; not a captive still at this site | Lio knows the examiner's identity and discovery of altered reports; transfer record points toward Lanthorne |

For writing, assign and record new identities before using pronouns: **Sella Reedmere** (Westroot clerk, female, she/her), **Orren Pike** (cellar porter, male, he/him), **Hesta Brookward** (Rainroot road warden, female, she/her), **Celia Venn** (transferred examiner, female, she/her), **Garrick Reed** (woodsman, male, he/him), **Dessa Flint** (complicit sealwright, female, she/her). These are authoring defaults, not claims that these names appeared in earlier chapters. A name collision or stronger voice discovered while writing may justify a recorded revision.

The required original evidence is the transfer ledger, genuine office instruction with criminal content, false-seal evidence, and examiner transfer record. True Seal Fragment and Briar Chain Link are the established inventory evidence rewards; the full documents need individual story-item IDs when the graybox integrates inventory. Do not treat two small tokens as the entirety of the preserved papers.

The clerk authenticates narrowly on site. Lio identifies Celia and recounts her discovery; the warden and documents corroborate the transfer. Garrick offers only what he saw at a public Progress stop and local directions. Enna combines the evidence in Bramblecross. The papers establish genuine access without identifying whether a particular named official is the culprit. The first leg was west from Briarhold; the documentary destination is Lanthorne, not a claim that every later road runs straight west.

Departure requires all four present captives and all evidence. A player who bypassed the Ledger Room must return for Sella and the documents; after Bracken's defeat the remaining officer cannot create a new boss or block cleanup. The other cell doors use a straightforward release control. Bracken's sealed personnel passage does not prevent the party's established departure route.

## Return, Rewards, And Ending

The return is a visibly long overland journey east. The woodsman appears before the tusker choice. Churned earth, tusks against bark, tracks, calls, and his warning communicate the risk. Two territorial Rainroot tuskers occupy their natural hollow. They are unaligned wildlife, carry no conspiracy evidence, and threaten no settlement. The safe detour loses no character or political content. During combat Lio moves the rescued group and Mara into cover.

Hesta points out Silverleaf at the fern bank near the start of the high trail, and the party packs three on arrival. At the rocky shoulder campsite, the player can rest once or use the crafting dialog to make Silver Fizzpop (20 HP). Add Silverleaf to Moonmint and Bubblecap to brew it from scratch, or use Silverleaf to upgrade a Healing Fizzpop. Both use a DC 10 Craft check. Hesta adds +5 and covers any remaining shortfall on the first brew. A later failure spends one Silverleaf and preserves the other ingredients. Victory in tusker hollow grants eight XP and one bundle of bristles taken from the bark after the animals flee. After the Bramblecross welcome, the player can visit Willow Market from the square and sell the bundle for four gold. Backtracking lets the player collect rewards from both paths.

Hesta names Ada Willowmarket as the person to tell about the Silverleaf patch. In Chapter 6 or later, telling Ada about the patch can unlock buying and selling Silverleaf and Silver Fizzpops at Willow Market. Chapter 5 establishes the source and leaves the market inventory for that later chapter.

The post-rescue milestone advances the normal player to level 5 through existing growth rules. Integration must grant this once, preserve XP already earned, never reduce a hero already at level 5 or higher, and avoid a second advancement from a separate duplicate boss-XP reward. Bracken's Sabre is a separate once-only pickup after the rescue; it does not interrupt the emergency or replace its emotional reward. The one-time court rest heals the hero and recruited active companion, including a downed companion, without consuming supplies; departure waits for this beat as well as the existing captive/evidence/reunion requirements. Modest road stores/currency and tusker rewards remain separate.

At Bramblecross, the public welcome first reunites the porter with town and Lio with Enna and Hollis. A separate private meeting includes Anwen and Quill. Only after the evidence reading and closing exchange may `chapterFiveClear` become true. Completion records rescue, Bracken's escape, and the faction revelation; it never requires `captiveLanternsRestored` or `livingBriarMarkSeen`. Lanthorne is the next story lead; Chapter 6 travel remains outside the prototype.

## Interaction And Repeat-State Matrix

| Surface | First / incomplete visit | Completed return and backtracking | Saved-state requirement |
|---|---|---|---|
| Relay departure | Known bearings and urgency; explicit continue | Required opening is one-shot | Chapter start independent of Chapter 4 completion |
| Overlook | Establish routes; one recovery action | Survey remains reviewable; recovery spent | HP, equipment, recovery-used state; checkpoint before entry |
| Approach entrances | Local evidence, route-specific check and stakes | Chosen entry cannot be retried for a quieter roll | Entry choice, check result, alert |
| Hub | Three wings and inner post; returning foreman lamp and timber-load stealth scenes | Each authored passage once; changed personnel/alert; unchanged visits skip | Scene history, capped passage count, pending lamp/load choice |
| Ledger desk | Chart review; unknown drawer contents; tool needed | Chart remains; taken key action disappears | Chart read, drawer opened, key owned, officer/clerk state |
| Workshop | Distinguish laborer from knowing sealwright | Tool/intervention rewards disappear; changed mechanism described | Laborer safe, sealwright resolution, shim, linkage state |
| Lanterns | Manipulate and explicitly transmit | Current panes, feedback, gold restoration, alert warning | Pane arrangement, invalid count, pending response, removed guard |
| Inner door | Key plus diversion, or declared assault | Open doorway stays open; no respawned duty key | Opened door and defeated detail |
| Inspection grille | Mandatory Lio resistance and silent recognition | No repeated near-shout on backtracking | First sight recorded before boss |
| Crown Table | Alert-dependent profile, Mara's cover | Local command broken; no repeated battle/reward | Frozen roster and victory; ordinary combat retry semantics |
| Carriage | Current untimed rescue step | Freed Lio; no repeated check or injury | Step, brake check/result, cost applied, rescue complete |
| Other captives/evidence | Required cleanup list names only known people | Empty cells and preserved papers; no duplicated rewards | Each captive and each evidence category separately |
| Sibling reunion | Brief release, then fuller safe conversation | Reviewable aftermath without repeated reward | Immediate reunion separate from fuller exchange |
| Wilderness | Time/distance markers, woodsman, warned route choice | No repeated automatic speech or wildlife fight | Heard witness, chosen path, battle resolution, reconvergence |
| Homecoming/case wall | Public relief before private analysis | Closing recap and lead remain reviewable | Homecoming separate from evidence meeting and final completion |

The October 18 greybox opens scene text automatically on first arrival or when local descriptions/opportunities change. Per-node saved fingerprints acknowledge the state actually presented, including changes made while the scene is open. Unchanged revisits keep movement available and omit repetitive arrival prose; Inspect/E always supports deliberate review. The first three quiet/suspicious hub passages supply the survey, receiving lamp, and timber-load sequence. Pending hallway choices resolve before movement resumes. New content scrolls to its beginning; movement keys remain blocked while a scene is open.

Knowledge-changing actions put the new finding first, show a clear result, then remove only the spent action. Close/Back returns to the actual room or map node. Incomplete topics remain available. Dialogue continuations must use current state or explicit transition output, avoiding stale React callback flags.

## Persistence And Checkpoints Before The Spike Is Accepted

Keep chapter-specific pure helpers; do not refactor the global dialogue engine. The October 11 interaction slice wires relevant fields into typed persisted state and defaults, with disk-save round-trip and partial-load checks. Extend this same bounded boundary when the full outcome model reaches runtime; pure full-chapter tests do not establish a completed save-safe chapter.

- A missing Chapter 5 state block in an older Chapter 4 save begins unstarted. Never infer quiet infiltration, a free recovery, a defeated guard, or a successful rescue from unrelated flags.
- `livingBriarMarkSeen` remains a tolerated legacy field; no new story or prerequisite reads it.
- Checkpoint at the overlook, after each completed wing, and after rescue before return. Persist current resources, entry, alert, personnel, signal history, and check results together.
- A post-wing checkpoint records resolved outcomes; loading must not reset the puzzle history or reroll a check. Mid-dialogue loads resume the pending phase or reopen the correct incomplete surface.
- Version and validate the Chapter 5 state shape when integrated. Do not silently coerce a corrupted partial save to a successful ending.

## Map And Art Gates

Seven planned maps are listed in `CHAPTER_5_CONTRACT.maps`; Bramblecross is reused. They are declared plans, not registered runtime maps. Build all graybox paths before commissioning finished maps.

For each map, produce a scale master with walkable centerlines, every node, forward/backward arrow aliases, trigger and one-shot boundaries, token clearance from walls/props, representative lantern reveal footprints, required landmarks, and overlay-safe areas. Check desktop 1280×720 and phone 390×844/430×932 layouts. The hub and reconverging return must show route alternatives without accidental walk-through connections.

Accept the schematic, then inspect the selected painting beneath the same overlay. Test each painting immediately on integration, including map-debug off, normal lighting, first visit, and backtracking. Preserve tile/node movement and all emoji/text fallbacks. Source masters and optimized derivatives follow the existing asset workflow.

Bracken, the Thornseal Guard, and the Thornroot Sentry must match [the enemy-cohesion record](../planning/enemy-cohesion-pass.md). Portraits, pane symbols, false/true brake feedback, prisoner staging, and the four-card boss layout are production requirements. Maps and final boss-room art wait for the interaction spike and full graybox acceptance.

## Acceptance Sequence And Coverage

1. **Contract established:** starting fixture, isolated pure consequences, required outcomes, scene matrix, and obsolete-plan reconciliation pass automated rules/build checks. Established September 5.
2. **Interaction spike:** a short playable workshop/desk/lantern/door loop, alert-dependent boss, and carriage rescue, with stable hooks and actual persistence. Implemented and mechanically accepted October 11. The fuller infiltration narrative is implemented and included in the November 13 artwork-readiness approval.
3. **Complete graybox:** all three entry routes, all alert outcomes, every wing order, required cleanup, companion-specific beats, both return routes, and Bramblecross ending. Implemented October 15 and refined through the owner's playtest. **Owner accepted readiness for artwork on November 13, 2026.**
4. **Map masters and production — next:** schematic acceptance, source-art generation, immediate painted-map alignment checks, and production asset audit. Follow [the Chapter 5 art-production handoff](../art/chapter-5-art-production.md); individual scale/lighting masters still need review.
5. **Release candidate:** desktop/phone review, uninterrupted Chapters 1–5 human playthrough, shared-system polish, full automated gate, and explicit deferrals.

Current executable checks cover required entry facts, real disk-save serialization, optional/absent/downed boundaries, every wing ordering, all 64 signals, first/second invalid responses, monotonic alerts, guaranteed direct entry, support counts, silent-removal consequences, independent workshop/light benefits, untimed fail-forward rescue, each required captive/evidence category, both return outcomes, and the exact ending.

Future browser checks must prove these same outcomes through actual controls, including pane edit versus transmission, keyboard leakage, Back/reopen, repeated actions, partial save loads, no duplicate damage/rewards, missing/downed companions, all four battle cards, and clue readability at phone width. A green pure contract is not a substitute for those tests.

Ancestry-aware reactions, animated player-rolled checks, and the whole-story companion differentiation pass remain in the post-Chapter 5 backlog. Chapter 5 itself still requires companion-specific writing.

## Contract Milestone Verification

`npm.cmd run verify` passed on 2026-09-05: production build; 66 rules tests, including 15 Chapter 5 contract cases; 35 Chapter 1, 31 Chapter 2, 12 Chapter 3, 16 Chapter 4, and 1 smoke test. Total: 161. The Chapter 4 suite includes importing the new disk fixture and reopening the accepted Relay ledger. The production asset audit scanned 171 images. Documentation links and `git diff --check` also passed.

An initial run had a timeout in the existing Chapter 1 downed-companion combat test. Its focused rerun and the subsequent full gate passed without any Chapter 1 code change. The cause of that interruption was not established.
