# Companion training beyond level five

**Proposal for future chapters.** The playable game currently ends companion training at level 5 and 120 lifetime XP. Keep every [existing specialization](../../src/data/companions.ts) and its [first-use benefit](../../src/game/companionTraining.ts). Give each path two possible techniques at level 8. Level 10 deepens the chosen technique. A player still gives just three orders and may change orders freely.

## Five levels on the road

| Level | What the player gains |
| --- | --- |
| 6 | Each companion gains 2 maximum HP and 2 current HP if conscious. Rowan reaches 22, Tilda 18 and Moss 19 on a standard save. |
| 7 | A conscious traveling companion improves the odds of existing checks in a specialty. Keep the same choice, attribute, target and consequences. |
| 8 | Choose one of two permanent techniques beneath the level 5 path. Show its level 10 benefit before confirmation. Allow deferral outside battle. |
| 9 | A short shared-rest lesson teaches a practical trick. The companion must be present and conscious to use it. |
| 10 | The level 8 technique improves automatically. Keep the same trigger and one use per battle. |

| Companion | Level 7 field skill | Level 9 rest lesson |
| --- | --- | --- |
| Rowan | **Shoulder to Shoulder** helps with Might or Grit, such as lifting a grate. | **Brace Together.** Once per rest, reduce the hero’s first fall or collapse damage by 2, down to zero. |
| Tilda | **Quick Hands** helps with Agility or Precision, such as slipping past the workshop press. | **Soft Landing.** Once per rest, a failed stealth approach avoids the opening damage. The alarm and fight still happen. |
| Moss | **A Second Reading** helps with Wit or Will, such as interpreting a hidden route. | **Mind the Measure.** Revisit the trigger. Failed basic recipes may be too rare by this level. |

## How a companion might help

The approved rule uses a companion d4 alongside the hero’s two d6s. Keep the highest two. The hero wins ties between dice. The [animated example](companion-roll.html) uses the same roll display as the game and a simulated level 7 Tilda. [Compare exact odds](training-preview.html#odds) by changing the attribute and target. Add the attribute once and count ties as successes.

| Dice total needed | Hero 2d6 | Assisted 3d4 | Keep best two of 2d6 and a d4 |
| --- | --- | --- | --- |
| 6 | 72.2% | 84.4% | 84.0% |
| 8 | 41.7% | 50.0% | 55.6% |
| 10 | 16.7% | 15.6% | 20.8% |

Three d4s favor the middle, making totals of 10 or more harder to reach. The companion d4 replaces the lower hero die only when higher. Show which die counted and whose help mattered, including in instant mode. Keep the original single action. Preserve existing guaranteed help such as Tilda’s stealth bonus and avoid granting two companion benefits on one roll. Check the frequency of eligible checks per companion before settling the pairings.

The field skills need authored opportunities before release. Tilda’s bell might be a goat bell with the goat still attached. Let her solve that problem in her own way.

## The second fork

Each cell gives the **level 8 effect** followed by its **level 10 replacement**. Trigger once per battle on the first qualifying action. A required order change means two consecutive companion turns, so toggling the menu cannot trigger anything. A hit requires contact. Guard lasts through the next enemy turn. Healing is capped at maximum HP.

| Level 5 path | Choice A | Choice B |
| --- | --- | --- |
| Rowan · Bulwark | **Shield Rim.** Linebreaker after Defend strips 1 extra temporary Guard on contact. At 10 it strips 2 extra. | **Hold Fast.** Shielding Step while Rowan is below half HP restores 2 HP to him. At 10 it restores 3. |
| Rowan · Banner Guard | **Rally.** After Support, a Linebreaker hit restores 2 HP to the hero. At 10 it restores 3. | **Gather In.** After Support, Shielding Step grants Rowan 2 Guard. At 10 he gains 3. |
| Tilda · Duelist | **Riposte.** After Defend, Quick Feint deals 1 extra damage on contact with the same foe. At 10 it deals 2 extra. | **Slip Away.** After Attack, Spoil the Timing grants Tilda 2 Guard. At 10 she gains 3. |
| Tilda · Trickrunner | **Empty Pocket.** After Support, Quick Feint strips 1 temporary Guard on contact. At 10 it strips 2. | **Wrong Foot.** After Support, Spoil the Timing grants the hero 1 Guard. At 10 it grants 2. |
| Moss · Wayhealer | **Shelter.** After Support, Quiet Ward grants Moss 2 Guard. At 10 he gains 3. | **Share the Warmth.** After Support, a Subtle Pressure hit restores 2 HP to the traveler missing more HP. At 10 it restores 3. Ties favor the hero. |
| Moss · Veilseer | **Find the Seam.** After Defend, a Subtle Pressure hit marks the target. The next hero hit on that enemy deals 1 extra damage. At 10 it deals 2 extra. | **Afterimage.** After Attack, Quiet Ward also reduces the selected enemy’s next attack by 1. At 10 it reduces it by 2. Use the stronger reduction if already weakened. |

**Example.** A level 8 Trickrunner who learned Empty Pocket uses Pocket Tricks, then Quick Feint against a shielded enemy. Tilda strips 1 Guard before damage. She can change targets or keep attacking the same foe. At level 10 the same move strips 2. Three turns of Pocket Tricks alone never trigger it.

The resolver and display support the extra die. The live level cap remains 5. The hand-painted numbers use brick red for Tilda, shield blue for Rowan and forest green for Moss. The three worn wooden faces meeting at the top of the tetrahedron show the same number at the tip. A dimmed die is discarded. The example starts with 2 and 5 against target 11 with Agility 3. Tilda rolls 4, bringing the total to 12.

## Training column

- The live panel and [training study](training-preview.html) show the current level and the next two. Fade the top of a fourth row into view only when more levels exist. Hide its details from focus and screen readers. **Earlier levels** opens previous benefits, including the clasp recipe. Keep any outstanding choice in view. XP beyond five is illustrative.
- Give levels 3, 5 and 8 illustrated cards. Put the chosen path, effect and next branch on the card itself. Selecting it opens the details or the pending comparison. Before a choice, label dependent levels “Depends on your path.”
- At level 8 a Wayhealer sees the two techniques, the upcoming rest lesson and a preview of the selected level 10 effect. Confirm once, then show that technique in the relevant battle order description.

## Checks before implementation

- Measure XP from representative future chapters before setting thresholds. Older saves retain excess XP. The current [growth normalizer](../../src/game/companionGrowth.ts) ties specialization to the maximum level. Preserve the level 5 choice independently of the cap and resolve missed choices in order on old saves.
- Test the twelve branches against solo enemies, groups, unguarded foes and fights shorter than two rounds. Compare fixed orders, alternating orders and tactical play across gear tiers. Recheck [Pocket Tricks with full fittings](../playtest-notes/tilda-support.md), shared Guard, hero and companion knockouts, retargeting and [free order changes](../playtest-notes/orders-balance.md).
- Track spent combat effects on the battle. Save rest-limited charges across travel, party changes and reloads. Check whether each field skill has enough opportunities to matter before committing to its art.
