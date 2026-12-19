# Liam’s Game | Chapters 1–5 review agenda

Recorded December 16, 2026 during the Chapter 5 merge. Chapter 5 has since merged. The decisions below describe intended changes. The owner subsequently authorized the [character and combat playtest](character-combat-playtest.md). That record supersedes the original estimates and unimplemented ideas below.

## 1. Review the whole adventure

Play the illustrated game straight through and compare each chapter with the original Chapter 1 promises. Sample narration, jokes, peril, dialogue, art, maps, controls, pacing, combat feedback and rewards. Read similar moments side by side, especially the opening and the return to Bramblecross. Where does the narrator sound like a different storyteller? Which early ideas disappeared? Which later discoveries deserve to carry back into earlier chapters? Record examples and recommend what to keep, restore or revise.

## 2. Learn from Chapter 5

The owner found this the smoothest workflow so far. Reconstruct milestones, review rounds and handoffs from the contract, changes, playtests, art decisions and available conversation history. Identify what saved time, where the owner spent the most effort and what slipped through. Distinguish defects, missed directions, newly discovered preferences and intentional creative decisions. Flag gaps in the evidence. Propose reusable checks or tools for repeated work and a short self-review before each owner review. Preserve decisions that benefit from the owner’s taste.

## 3. Make the dice understandable

Trace a check, a hero attack and an incoming hit from the die through stats, equipment, rounding and Guard. Explain which stats matter and when an increase changes the result. Decide how much of the math the player should see.

**Decision from the owner** — Replace the d20 for skill checks. Keep a roll, reduce its influence, and give attributes more weight. This decision concerns skill checks only. The owner selected 2d6 plus the full attribute.

The [odds comparison](../../scripts/review/skill-odds.mjs) covers a single die and two-die alternatives. Retune difficulties and situational bonuses together, including the old +5 from Hesta (now +2). Show chances for a novice, specialist and well-equipped hero. Check automatic success or impossible rolls, alternate routes and failure consequences. Never change the die alone and keep the old DCs.

## 4. Give each race a signature move

Explore universal Strike plus one move tied to racial strengths. Consider retaining Focus Step for Humans. Give each move a reason to choose it in a particular situation. Compare all eight races with and without equipment and check that earned weapons stay useful.

## 5. Let starting moves grow

Compare current stat scaling with full Might and automatic level milestones. Check growth paths including noncombat choices, Agility and Vitality availability, and whether bonuses change visibly. Compare early fights, weapon upgrades and the alerted Bracken encounter before tuning. Show the effect of a level-up before the player commits.

## Combat discussion follow-up

Agreed direction for design, pending implementation and balance testing

- Defender Agility competes with attacker Precision for heroes and enemies. Partial dodges halve damage before Guard. Full dodges should be rare. Protect the early game from frustrating misses.
- Explore Accurate (harder to dodge), Unerring (cannot be dodged), Heavy (more damage, easier to dodge) and Sweeping (turns full dodges into partial dodges).
- Include critical hits. Use a stat other than Precision to avoid concentrating too many benefits in one stat. Exact odds, caps and damage remain open.

Proposal for discussion

- Instinct represents noticing an opening. Try a critical chance equal to Instinct as a percentage, capped at 10%. Roll once per attack action and only on a normal hit. Add half the rolled attack total, rounded down, before defenses. Compare damage and frequency across races, multi-hit moves and enemies before approval.

## Six more attributes | agreed roles, proposed examples

Reviewed main at c1afa0f. Preserve distinct ways to solve problems. A stat can earn its place through exploration, relationships or preparation without adding a passive combat modifier.

- Will holds focus against outside pressure. Keep magical attacks and resistance to enchantment.
- Wit connects clues. Consider tactical insights that explain enemy patterns while leaving existing intent information visible.
- Charm wins people over. No current check or combat formula found. Consider moving the two Briarhold bluffs from Heart to Charm.
- Grit keeps the hero going under strain. Currently contributes to Counterweight Drop. Explore a smaller Shaken penalty and endurance options on hard journeys.
- Craft rewards preparation. Build on Silver Fizzpop brewing with an earlier opportunity and practical solutions such as quietly loosening the culvert grate.
- Heart earns trust and protects others. Keep calming the hound, healing and protective skills. Consider helping a companion recover.

Open question for a growth review: does each choice pay off soon enough to notice, including without special gear? Check the Craft and Grit pairing first. Specific effects and numbers still need playtesting.

## Level-up choices | approved design

Each level-up grants +1 to two distinct attributes. Offer six presets and a Customize option.

| Preset | First +1 | Second +1 |
| --- | --- | --- |
| Power | Might | Precision |
| Fortitude | Guard | Vitality |
| Finesse | Agility | Instinct |
| Insight | Wit | Will |
| Spirit | Heart | Charm |
| Resourcefulness | Craft | Grit |

Customize lets the player select any two different attributes from all twelve. A preset and Customize are alternative ways to spend the same two points. No doubling up within a level. The same attributes can be chosen again on later levels.

Suggested verification when implementing this design
- All 66 distinct pairs work. Choosing a preset and choosing its matching pair manually give identical results.
- Allow changes before confirmation. Never apply a partial choice or grant points twice.
- Check both the ordinary and Chapter 5 level-up paths, existing saves and the current +4 HP award. Decide whether increasing Vitality also changes HP beyond that award.

## Attribute review | Chapters 1–5 and future chapters

Review all twelve attributes in existing chapters alongside the whole-game review. Repeat during planning and playtesting for future chapters. For each opportunity, record the current behavior, what changes for the player, when that benefit first appears, and how the scene works for a hero without that strength. Include passive benefits and alternate choices. Preserve required clues and story progression.

Scenes to examine first, with potential changes for discussion

| Chapter | Starting point | Opportunity |
| --- | --- | --- |
| 1 | Hearthhollow and the Lantern Shrine | Introduce a useful Craft choice before leaving the village. Check how clearly the shrine communicates Will. |
| 2 | Collared hound | Preserve Heart for calming the hound. Explore Precision for working the clasp without hurting the animal. |
| 3 | Westroot and the Hold debate | Let Wit connect evidence or Charm draw out a hesitant speaker while preserving the order of revelations. |
| 4 | Listening Mile and Folded Map | Let Instinct distinguish an extra sound or Wit explain a false lead after an attempt. Preserve the player's puzzle solving. |
| 5 | Briarhold and Rainroot | Review Charm for the two bluffs, Craft for the grate, Grit for Shaken and the climb, and Agility for sneaking. |

Compare all six presets and mixed builds over the full adventure. Look for long gaps between choosing an attribute and seeing a benefit. Prioritize existing scenes where a change in approach would matter. Avoid adding a roll to every interaction or requiring every chapter to use all twelve attributes.
## Combat ideas to retain for prototyping

The direction is agreed. Move names, numerical examples, progression thresholds and special effects are candidates for testing. The first playable pass uses the values in the playtest record.

- Keep one reliable Strike, one signature move per race and additional equipment skills. Compare full Might against current scaling. Try die upgrades at levels 3, 5 and 7 and improving signature effects so even noncombat builds progress. Keep a reason to choose Strike and a reason to pursue rare weapons.
- Test a Precision versus Agility contest for both sides. Start with no enemy full dodges in Chapter 1, introduce them sparingly later, prevent consecutive enemy full dodges and show evasiveness. One evasion outcome per attack. Resolve evasion, then possible critical, then defenses. Explain temporary Guard separately.
- Alongside Accurate, Unerring, Heavy and Sweeping, try Keen (more critical hits) and Devastating (stronger criticals). Consider a telegraphed opening after dodging a committed blow. Check interaction with critical caps, multi-hit moves, piercing, Guard break and Shaken.
- Test low and high rolls across all races, alternate growth paths, gear, companion orders and early fights through alerted Bracken. Check that enemy criticals preserve a fair chance to react.

| Race | Candidate signature | Stats | Tactical purpose |
| --- | --- | --- | --- |
| Human | Focus Step | Precision, Wit | Reliable accuracy against evasive foes |
| Stonekin | Stonewall Bash | Guard, Grit | Trade damage for protection |
| Sylvan | Leafstep Strike | Agility, Instinct | Slip through defenses |
| Emberling | Kindled Blow | Might, Will | Lingering fire |
| Tideborn | Turning Tide | Instinct, Heart | Aid an injured ally |
| Cloudling | Guststep | Agility, Precision | Two smaller hits |
| Mossback | Rootbound Slam | Vitality, Guard | Weaken the next blow |
| Moonmark | Glimmer Strike | Wit, Will | Expose an opening for the next hit |

## Attribute ideas to retain

- Will powers magic and mental resistance. Wit offers extra tactical information, puzzles and deductions. Preserve standard enemy intent for everyone.
- Charm supports persuasion, negotiation, distraction, taunting, rallying and peaceful resolutions where appropriate. Heart supports empathy, mercy, healing, rescue and cooperative moves. Always let a player choose kindness.
- Grit can reduce Shaken and hardship, with Second Wind as an optional once-per-battle recovery idea. Craft can improve brewing or item use, without double counting, and unlock repairs, salvage, devices and trap solutions.
- Let a build unlock a new action as well as better odds. Preview actual benefits including thresholds that have yet to be reached.

## Owner decisions following the consistency review

Keep the complexity of the mystery and the longer emotional scenes that earn their space. Recover humor and whimsy. Break up longer runs of narration by letting the player act, even through a single purposeful button or a simple choice. Look for the moment the player could do something. Do not make every paragraph a compulsory click.

The owner endorsed these four priorities in order.

1. Protect the game’s identity. Capture the narrator’s voice, restore everyday whimsy and keep a clear personal objective underneath the political mystery.
2. Improve play. Review agency, discovery, reading stretches, mobile navigation and opportunities for all twelve attributes across Chapters 1–5. Revisit growth, skill checks, combat and racial moves as recorded here.
3. Strengthen continuity. Carry companion characterization back into earlier chapters. Trace people, objects, promises, knowledge and visual consistency.
4. Validate the whole experience. Play straight through the illustrated Chapters 1–5, observe engagement, confusion and pacing, and rerun after changes.

See the [consistency review](chapters-1-5-consistency-review.md) for examples. Individual edits remain open. Character and combat work and the approved Briarhold approach are underway. Other individual scene proposals remain for review.
