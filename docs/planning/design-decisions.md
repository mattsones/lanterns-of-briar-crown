# Liam’s Game · current design decisions and art queue

Use this register to resume work. **Fixed** means the owner chose the direction. **Trial** means the current implementation or candidate still needs evaluation. **Idea** means no implementation decision yet. A fixed direction can have trial numbers. Check the [current handoff](../codex-handoff.md) for delivery status and the [review agenda](chapters-1-5-review-agenda.md) for the discussion behind these decisions.

## Fixed direction

| ID | Scope | Owner direction | Working reference |
| --- | --- | --- | --- |
| D01 | Whole adventure | Keep the complexity of the mystery and a clear personal goal. Recover everyday humor, curiosity and the warm narrator. Give the player more opportunities to act during long reading stretches, including a purposeful button or small choice. Let quiet emotional moments breathe. | [Creative guide](creative-and-gameplay-guide.md), [writing rules](../story/writing-rules.md) |
| D02 | Chapters 1–5 and future chapters | Protect identity, improve play, strengthen continuity, then validate the whole journey. Review all twelve attributes across existing and future chapters. A build should sometimes unlock a different action. Preserve required clues, recovery after failure and the option to act kindly. | [Whole-game review](chapters-1-5-consistency-review.md) |
| D03 | Skill checks | Roll **2d6 plus the full relevant attribute**, including earned equipment bonuses. Meet or exceed the difficulty. Keep existing resolved checks when loading saves. This decision applies to skill checks only. | [Dice](../../src/game/dice.ts), [derived stats](../../src/game/stats.ts) |
| D04 | Level-up | Award +1 to each of two different attributes. Offer six presets or Customize. Allow changes before confirmation and show the outcome. A later level may repeat the same pair. Keep the standard +4 HP. | [Presets](../../src/data/character.ts), [growth rules](../../src/game/growth.ts), [preview](../../src/components/modals.tsx) |
| D05 | Combat choices | Give every race Strike and a distinctive second move tied to its strengths. Starting moves grow with the hero. Retain worthwhile equipment actions. | [Starting moves](../../src/game/heroMoves.ts), [equipment skills](../../src/data/skills.ts) |
| D06 | Combat outcomes | Compare defender Agility with attacker Precision for both sides. Favor partial evasion, make full dodges rare and protect early-game hit reliability. Include critical hits governed separately from Precision. Give attacks distinctive properties. | [Contact rules](../../src/game/contact.ts), [battle integration](../../src/App.tsx) |
| D07 | Character identity | Will supports magic and mental resistance, Wit deduction and tactical insight, Charm persuasion, Grit endurance, Craft preparation and practical solutions, Heart empathy and protection. Apply these roles when reviewing scenes. | [Attribute agenda](chapters-1-5-review-agenda.md) |
| D08 | Chapter 5 opening | Proceed with the approved Briarhold approach revision. Let the player participate in the climb and support Mara. Preserve the rescue deadline, concealment, silent climb and route choices. | [Approach plan](briarhold-approach-actions.md), [runtime](../../src/game/chapter5Runtime.ts) |
| D09 | Development | Keep the playable milestones and focused saves. Codex reviews continuity, ordinary play, art and failure cases first. Reserve owner attention for creative judgment. Use parallel agents for independent tasks with clear file ownership, then integrate and verify together. | [Retrospective](../playtest-notes/chapter-5-development-retrospective.md), [self-review](chapter-self-review.md) |
| D10 | Combat decisions | Exercise every race with each of the three companions in each chapter. Compare single attacks with changing tactics. Teaching fights can remain forgiving. | [Combat review](combat-tactics.md) |
| D11 | Player build | Keep the ordinary adventure free of developer controls and prototype language. Keep shortcuts separate for internal testing. | [Review workflow](chapter-self-review.md) |
| D12 | Equipment crafting | Give major equipment two modification slots. At a smithy, players can craft upgrades or salvage their ingredients. For either action, roll 2d6 + Craft yourself or pay the smith for a guaranteed result. | [Material ideas](../playtest-notes/chapters-1-5-player-feedback.md) |
| D13 | Companion progression | Use lifetime XP thresholds of 0, 20, 45, 75 and 120. Advance automatically through level 4. At level 5 the player chooses one of the companion’s two specializations. | [Tideborn playthrough](../playtest-notes/chapters-1-5-player-feedback.md) |
| D14 | Stealth and protection | Hiding in the Crown Den prepares an ambush and still requires defeating the patrol. Surprising the signal officer improves the first hit. Briarproof Weave also protects against thorn-based enemies. | [Stealth and hazards](../playtest-notes/stealth-and-hazards-review.md) |

See the [four-objective development plan](equipment-and-progression-plan.md) for proposed values, dependencies and tests.

### Approved equipment slots · D12

The [smithy preview](smithy-preview.html) layout is approved with one revision. Click the large item portrait or its upper-right Change item control to choose among equipped and packed copies in one list. Enhancing or salvaging a packed item leaves it in the pack and does not alter the equipped copy.

Show only learned recipes in the crafting menu. Cloak clasps are exclusively companion-taught. Rowan, Tilda and Moss each teach a unique clasp recipe. Moss’s Last Light prevents a lethal hit once per rest. The timing of the lessons and which recovery stops count as a rest are still open.

Weapons take a grip and a blade or head. Armor takes plating and lining. Helmets take reinforcement and padding. Cloaks take fabric and a clasp. Leave trinkets unchanged. Show an illustrated icon for each fitted modification when inspecting equipment.

Exceptional Craft results give full material recovery. A fitted modification has the same effect regardless of the roll. Before implementing, settle how to prevent a refunded craft followed by salvage from duplicating ingredients.

### Approved growth pairs

Power grants Might and Precision. Fortitude grants Guard and Vitality. Finesse grants Agility and Instinct. Insight grants Wit and Will. Spirit grants Heart and Charm. Resourcefulness grants Craft and Grit. Customize permits all 66 distinct pairs. Confirm both the ordinary and Chapter 5 progression paths.

## Trial settings to review

These are the first pass. Follow the linked code for exact values and branch behavior.

| Related decision | Trial | Check before keeping |
| --- | --- | --- |
| D03, D07 | Difficulties 10–13. [Chapter 5 checks](../../src/story/chapter5.ts) use Charm for bluffs, Agility for sneaking and +2 help from Hesta for brewing. | Compare beginner and specialist outcomes, companion help, guaranteed first brew and completed legacy checks. |
| D04 | Vitality grants another +2 current and maximum HP when selected. Existing HP totals remain intact. | Compare preview and saved result with a wounded hero. Verify preset and custom equivalents. |
| D05 | Increase starting dice at levels 3, 5 and 7. Strike keeps a base bonus and half Might. Signature moves have distinct effects. | Compare every race, noncombat growth and equipment through Bracken. Preserve reasons to choose either starting move. |
| D06 | Instinct drives critical chance on normal hits. Test the 10% critical cap, 5% full dodge ceiling, protection against consecutive full dodges and the six attack properties Accurate, Unerring, Heavy, Sweeping, Keen and Devastating. Grit reduces Shaken. | Compare early encounters, normal and low resources, companion survival, temporary Guard and multi-die moves. A few repeatable wins do not establish a win rate. |
| D01, D08 | Test the revised opening at phone and desktop sizes. | Compare actions and visible text with the [pilot](../playtest-notes/chapters-1-5-review-pilot.md). Verify reload at each new beat and unchanged choices after reaching shelter. |

### Equipment balance and salvage proposals · D12

Test Moonmint Cushioning at 2 HP per defeated enemy with a 4 HP battle cap, including companion finishes. Compare complete loadouts for healing, damage prevention and repetitive strategies. Test Silentweave on concealment and Briarproof Weave on both thorn hazards and combat hits from thorn-based enemies.

Salvage one slot at a time, keeping the item and the other modification intact. Show the fee and expected returns before confirmation. Consider always returning rare ingredients, with the Craft roll determining common material recovery. The smith could guarantee full recovery. Fees, quantities and thresholds remain open. Test repeated crafting and salvage for material or XP exploits. Review [skill-check balance](../playtest-notes/skill-check-balance-review.md) before adding attribute bonuses.

## Art queue

| Trigger | Next work | State |
| --- | --- | --- |
| Equipment modifications | After recipe selection, check the inspection layout at phone size and illustrate one distinguishable icon per modification. | Icon direction approved. Recipes and artwork pending. |
| Growth card set | Retain paintings when the new pairing still fits. | All five retained after comparison at actual size. |
| Finesse | Large feather, smaller upright thorn, curved motion trail. | Owner approved [v04](../art/character-combat-art-catalog.md). Bound to the game and checked with image loading disabled. |
| A scene changes viewpoint, cast, prop, lighting or knowledge | Compare the previous and next images, map, portraits and actual game crop. Check the revised Briarhold opening against the existing approach image at its reveal. Record identified gaps before commissioning a replacement. | Ongoing. See [scene art selection](../../src/story/chapter5SceneArt.ts) and [comparison groups](../../scripts/review/sequences.json). |
| Combat UI changes | Keep attack buttons text-only, including racial moves and equipment. Measured Cut v02 stays on file. | No new attack artwork scheduled. [Owner art decisions](../art/chapter-5-remaining-art.md) |

## Superseded or unresolved records

- The implementation pause ended for character and combat work and the approved Briarhold approach. Other scene proposals remain open. The original d20, the 2d4 suggestion and old +5 Hesta examples are historical.
- The [approach plan](briarhold-approach-actions.md) uses proposal language. D08 records the later decision. Its alternate drafts and optional overlook extension remain ideas.
- Resolve, Cleverness, Heart and Craft remain legacy [emblem keys](../../src/data/growthArtwork.ts). Use the new preset names in player-facing copy. The historical Crown Table approval records v03, while [production artwork](../../src/data/chapter5Art.ts) uses v04. Preserve that distinction when comparing references.
- The [first review](../playtest-notes/chapters-1-5-review-pilot.md) predates these changes. Rerun diagnostics before citing missing attribute uses, reading lengths or combat results. The uninterrupted illustrated human playthrough remains outstanding.

## Ideas awaiting a decision

Possible future tests include full Might scaling for Strike, guaranteed critical openings, Second Wind, alternate Craft routes, potion potency, new companion interactions and returning Ada’s lens as a relationship beat. Keep the established [Chapter 6 continuity](../story/chapters-2-5-story-bible.md#chapter-6-continuity) obligation to return the borrowed lens. Only the treatment of that scene is open.

## Update convention

Edit the relevant row in place. Keep its ID and record the latest owner decision, scope, evidence link and next review trigger. Separate delivery evidence from creative approval. For art, record the accepted filename and the runtime binding separately. Move replaced guidance to a short historical note when it could still cause confusion. Keep playtest details in the linked reports.
