# Chapters 1–5 · Equipment, companions, exploration and balance

This is a development plan. [D12–D14](design-decisions.md) record approved decisions. Implemented effects, costs, lessons and difficulties below remain subject to playtesting.

## Current implementation

- All 17 [recipe definitions](../../src/data/equipmentCrafting.ts) are playable. Open Enhance to learn the smith's current lessons. The hero can return to the Bramblecross smithy beside Willow Market after the welcome, before the final report. Carry at least two Silverleaf for Silverleaf Lining. A Rainroot Tusker Bristle can replace an ordinary bristle and grants +1 Craft on that fitting attempt. Ordinary missing ingredients are sold at posted prices. Rare supplies must be gathered. Remove an exceptional fitting for free because no materials remain in it.
- The portrait selects a copy without changing equipment. Salvage before selling modified equipment. Old saves receive individual gear identities from their existing item counts. The [equipment rules](../../src/game/equipmentCrafting.ts) validate ownership and actual materials spent. The [combat rules](../../src/game/equipmentEffects.ts) define thorn enemies and melee actions. Tests cover duplicate gear, paid and personal jobs, rare recovery and effect limits.
- Growth and all six specializations are playable. Level 3 lessons are learned at rest. Choose a permanent path in the Companion menu at a safe moment. During the rescue the choice waits for safety at the court. Moss's first Field Mending also protects against Shaken during that enemy turn. Last Light refreshes on genuine rests. Resting, changing companions and loading saves have separate effects.
- The optional Lantern Road binding, Crown Den ambush, Cargo Siding cover, detour brace and Briarhold signal approach are playable. The signal officer's surprise lasts for one hero attack. The timber salvage, cloak checks and blind-junction bonus use the same equipped-copy rules.
- The [desktop review](../playtest-notes/desktop-ui-review.md) records findings and reproducible captures. All material and fitting icons are in place. The [combined study](../playtest-notes/equipment-combat-matrix.md) informed the live one-Guard adjustment. The [order trials](../playtest-notes/orders-balance.md) support free switching. The [fixed Support study](../playtest-notes/tilda-support.md) found a strong interaction with full fittings. Retain four Guard while monitoring the combined equipment bonuses. The [optional check comparison](../playtest-notes/optional-checks.md) supports keeping both targets at 11.

## Equipment Vitality

Briarweave Vest adds 2 maximum HP and Ironroot Ribplate adds 4 through Vitality. Equipping armor never heals. Lowering the maximum caps current HP. Saves track the equipment portion separately so legacy heroes retain earned HP and repeated loads preserve the same maximum.

## Delivery order

| Milestone | Work that can run together | Playable result |
| --- | --- | --- |
| 1. Baseline and saves | Record combat outcomes, inventory and XP along quiet and combat-heavy routes. Define how individual gear, recipe knowledge, companion growth, rest effects and one-time encounters survive saving. | Load old checkpoints, including the 69 XP Tilda case, and round-trip without losing progress. |
| 2. First playable examples | Build companion growth, a smithy example, and the Crown Den ambush independently. Extend the simulator alongside these features. Assign one integration owner for shared save, battle and menu code. | Recover root fiber, modify one weapon, fight a patrol, see a companion advance, salvage the grip and reload. |
| 3. Complete the systems | Add remaining recipes and drops, companion lessons and specializations, and selected chapter encounters. Share material IDs, effect definitions and combat rules. | Travel from either side of the high trail, craft at the intended locations, and finish all five chapters on old and fresh saves. |
| 4. Art and balance | Once the layout and recipe list work, illustrate the icons and lessons while simulations compare the combined systems. | Review actual mobile and desktop screens, tune excessive combinations and verify illustrated builds. |
| 5. Release check | Run the full verification suite and uninterrupted production journey. Record results and any unresolved decisions in the handoff. | A tested build ready for a human playthrough. |

## Full desktop UI review

Requested as a separate review of the whole game. Capture representative screens at 1280 × 720, 1440 × 900 and 1920 × 1080. Include title, creation, onboarding, exploration and controls in every chapter, dialogue and art, puzzles, combat, loot, level-ups, companion management, quests, equipment, shops, crafting, audio, saves, defeat and ending. Exercise keyboard and mouse, full inventories, long text, empty states and overlays.

Assess how the game uses the available width and height, including reading length, art crops, spacing, information hierarchy, contrast, keyboard focus, scroll burden and whether next actions are visible. Deliver prioritized recommendations with screenshots, affected resolutions, and proposed fixes. Preserve the approved smithy layout as the starting point. Check the equipped and pack views separately.

## 1. Equipment crafting and salvage

Open Enhance at Bramblecross or Tasmine’s smithy to learn Rootbound Grip. The boar drops one bundle of bristles and the Cellar Skulk drops two treated root fibers. The Warden and Roadwatcher supply seal-cloth, the Roadwatcher also drops thorn scraps, and the cargo and relay sentries supply plates. The grip reduces the remaining Shaken penalty after Grit by up to 2.

- Track which individual item carries each modification. Test owning, equipping, selling and salvaging two identical weapons with different grips. Old equipment starts unmodified. Trinkets remain unchanged.
- Use grip and blade/head, plating and lining, reinforcement and padding, fabric and clasp. Start with two candidates per ordinary slot and the three companion clasps. Show only learned recipes. Preview ingredients held, resulting effects, odds, failure cost and smith fee before committing.
- Prototype the Cellar Skulk’s treated root fiber and a Rootbound Grip at the Bramblecross smithy. Follow with the [material sources](../playtest-notes/chapters-1-5-player-feedback.md) and safe alternatives. Preserve story items and existing recovery rewards. Check that materials are available while recipes are still useful.
- Both fitting and salvage offer a personal 2d6 + Craft roll or paid guaranteed work. Remove one modification without damaging the other slot or base item. Exceptional results recover all materials without improving the effect. Track materials actually spent so refunded materials cannot be recovered twice. Prevent repeat XP or sale-profit loops.
- Test basic, advanced and masterwork targets of 8, 11 and 13 before setting fees. Never destroy a unique ingredient on a miss. Trial Moonmint Cushioning at 2 HP per defeated enemy, capped at 4 HP per battle including companion finishes.
- Catalog illustrated icons for each chosen modification, new ingredients and three companion teaching scenes. Verify at phone size with the inventory, comparison and salvage screens. Preserve fallback icons.

### Illustration queue

The five materials and all 17 fittings now have dedicated illustrations. The six transparent fitting sheets and five material images live in `assets/icons/items/`. Recipe selection, filled slots, the picker, inventory and equipment rows, sales and confirmations retain their text and fallback icons. Reviewed all silhouettes at 92, 34 and 24 pixels. The desktop and phone smithy flow and duplicate equipment sale tests passed. The three illustrated clasp lessons appear at rest.

| Group | Paintings needed | Continuity check |
| --- | --- | --- |
| Materials | Treated Root Fiber, Boar Bristles, Thorn Scraps, Seal-Cloth, Sentry Plate | Differentiate the common bundle from Rainroot Tusker Bristles. The cloth and fiber must not look like Edden's or Lio's evidence. |
| Weapon | Rootbound Grip, Counterbalanced Grip, Thornbound Edge, Gatebreaker Fitting | Show the fitting itself so a sword, hammer or pike can use it. |
| Armor | Ironroot Reinforcement, Briarspike Plating, Bristle Padding, Silverleaf Lining | Rigid plates and soft linings should read differently at small sizes. |
| Helm | Sentry Browplate, Thorncrest, Moonmint Cushioning, Whisperweave Padding | Keep the brow silhouette distinct from torso plating. |
| Cloak | Silentweave, Briarproof Weave, Guardian’s Knot, The Second Thought, The Last Light | Keep folds of fabric distinct from small metal clasps. |
| Lessons | Rowan tying the knot, Tilda showing the catch, Moss setting the stone | Three small nonblocking illustrations. Follow the companion portrait references and avoid a chapter-specific backdrop. |

## 2. Companion progression

The [XP route audit](../playtest-notes/companion-xp-audit.md) projects level 5 during the rescue on a quiet route. Verify timing in play before changing thresholds or presenting a specialization mid-scene.

Use lifetime XP. Each threshold grants its benefits once. Level 1 starts at 0. Levels 2–4 are automatic. At 120 XP, present the two specialization choices at the next safe moment and preserve a pending choice across saves. The path names already exist. The following effects are candidates.

| Companion | Level 1 | Level 2 · 20 XP | Level 3 · 45 XP | Level 4 · 75 XP | Level 5 · 120 XP, choose one |
| --- | --- | --- | --- | --- | --- |
| Rowan Reedshield | 18 HP, Guardian | +2 HP. First Shielding Step each battle grants 5 Guard instead of 4. | Teach Guardian’s Knot. | Linebreaker removes 1 extra temporary Guard on contact. | **Bulwark** also protects Rowan for 2 on his first Shielding Step. **Banner Guard** lets the first Steadying Support heal each ally for 2 extra HP. |
| Tilda Quickstep | 14 HP, Skirmisher | +2 HP. First Spoil the Timing reduces the next attack by 3 instead of 2. | Teach The Second Thought. | Quick Feint deals 2 extra damage the first time Tilda switches targets each battle. | **Duelist** adds 2 damage to the first Quick Feint against a wounded foe. **Trickrunner** lets the first Pocket Tricks weaken the target’s next attack by 2. |
| Moss Fenmere | 15 HP, Sage | +2 HP. First Quiet Ward grants 4 Guard instead of 3. | Teach The Last Light. | First Field Mending also clears Shaken from the hero. | **Wayhealer** gives the more injured party member 3 extra HP on the first Field Mending. **Veilseer** lets the first Subtle Pressure weaken the target’s next attack by 2. |

All “first” effects reset each battle. Preview actual numbers in the companion menu and log triggers. Trial clasp lessons at the next rest with that companion. Learned recipes persist after switching. Only companions teach clasps.

- **Guardian’s Knot** grants a companion 4 temporary Guard on first falling below half HP while conscious each battle.
- **The Second Thought** converts the first partial dodge to a full dodge each battle. Compare against the rare-dodge goal and test a smaller reduction if necessary.
- **The Last Light** leaves the hero at 1 HP after a lethal blow once per rest. Define qualifying rests explicitly. Changing gear, saving and reloading cannot reset it.

### Approved XP and notifications

Keep the 5 XP trust bonus and grant 8 XP per conscious victory including Chapter 5. Pay once per obstacle to the active, conscious companion. No passive XP for routine crafting, gathering, rereading or returning. Keep automatic level notices brief and nonblocking, with a portrait, level and one line of detail. The existing six specialization directions are approved.

| Chapter | Other accomplishments |
| --- | --- |
| 1 | Understand the cellar mural, 4 XP. |
| 2 | Free the kennel hound, 8 XP instead of its combat reward. Open the Westroot Gate, 4 XP. Ambushing the patrol still requires victory. |
| 3 | Solve the Witness Stones, 6 XP. |
| 4 | Decode the Folded Map and find Lio’s message, 4 XP each. |
| 5 | Open the inner post by key or combat, 8 XP total. Rescue Lio, 6 XP. Gather the remaining captives, 6 XP total. |

Track the XP curve with one companion and with swaps. Do not assume level 5 is reachable by Chapter 5.

Distinguish lifetime XP from any older saves with previously applied levels. Preserve earned benefits and avoid double-counting. A level 1 Tilda with 69 XP should become level 3, show 69/75, get one notification and have one lesson pending. Show a brief portrait and benefit summary at a safe break. Test active and reserve companions, downed allies, reloads and deferred choices.

## 3. Stealth and environmental hazards

Use the [scene review](../playtest-notes/stealth-and-hazards-review.md) for alternatives and failure handling. Start with the following trials. Keep hazards optional, telegraph the consequence, cap injury at 1 HP remaining, and save each result once.

| Chapter | Trial |
| --- | --- |
| 1 | Lantern Road cache. The vest is guaranteed. Risk a scratch for extra fiber. |
| 2 | Crown Den. Hiding prepares an ambush. Only victory clears the patrol. |
| 3 | Cargo Siding. Offer an unprepared party a chance at 2 opening Guard. Keep the ledger’s guaranteed preparation stronger. |
| 4 | Detour 817. Optional salvage from splintered braces after securing the bell cord. Compare rewards with route 811. |
| 5 | Prioritize the signal officer. Trial one first attack with no basic defense or dodge after a successful approach. Preserve his second-turn alarm. Compare the timber-carrier salvage with the workshop spring arm and pilot one before adding both. |

Silentweave can assist slipping behind the wagon, sneaking past the press and hiding from the investigator. Avoid stacking with Tilda’s help. Test Briarproof Weave against thorn hazards and the first two damaging hits by thorn-based enemies each battle, reducing each by 1. Define eligible foes explicitly.

## 4. Skill checks and combat balance

Keep 2d6. Use the [skill review](../playtest-notes/skill-check-balance-review.md) to compare actual bonuses before and after equipment. Enumerate all 36 outcomes, including aid and equipment swaps. Trial DC 11 versus 12 on the optional guard bluff and records-officer ambush. Preserve accessible basic healing and viable routes for low attributes.

Run the combat matrix and tactical comparison for every race and companion plus solo, without modifications, with plausible chapter gear and with strong combinations. Include all six specializations, quiet and alerted parties, repeated moves and adaptive play. Compare win rates, turns, consumables, damage prevented, ally knockouts and whether the signal officer warns Bracken. Check upgrades that favor one strategy too strongly or make the boss trivial. Test rest resets, healing loops and companion finishes separately.

Run affected browser tests and rules at each milestone. Before handoff run `npm.cmd run review:story`, `npm.cmd run review:matrix`, `npm.cmd run review:tactics`, `npm.cmd run verify` and `npm.cmd run playtest:journey`. Review new art, dialogue continuity and earned rewards on both desktop and phone.
