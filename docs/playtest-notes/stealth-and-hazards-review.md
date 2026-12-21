# Chapters 1–5 · Stealth and environmental hazards

**Design review only.** Start by recognizing stealth the player already performs. Pilot one early hazard, one patrol ambush and one optional Briarhold maneuver. Each offers a reason to take a risk and a way to decline. Keep the critical path playable with no new mandatory rolls.

## Existing opportunities

The [Briarhold actions](../../src/components/Chapter5Spike.tsx) use the [Chapter 5 targets](../../src/story/chapter5.ts). Three choices already involve moving or staying out of sight. **Silentweave** could improve these without changing the underlying attributes.

| Choice | Existing roll | Consequence to preserve |
| --- | --- | --- |
| Slip behind the receiving wagon | Precision 11 | A miss still gets the party inside, under suspicion. The Charm cover story, open assault and culvert remain distinct. |
| Slip past the workshop press | Agility 11 | Success reaches the stairs without disabling the feed or collecting the shim. A miss raises the alarm. The cooling rack remains safe cover. |
| Hide beside the ladder well | Instinct 11 | Only available when a guard investigates a bad signal. Keep Tilda’s existing help. Never require a mistaken signal to make a cloak worthwhile. |

The investigator takedown and the records officer ambush test Precision against 12 and 11 respectively. Both are quiet, but the challenge is physically subduing someone. Exclude them from a concealment perk. Likewise, keep Charm bluffs, the culvert grate and Chapter 4’s Instinct ambush search separate.

The clearest existing noncombat injury is the **unlit carriage brake**. A failed Instinct 11 check costs up to 4 HP and leaves at least 1 HP. Light already avoids the roll. Preserve that payoff and the unavoidable rescue outcome. A thorn-resistant cloak would do little against a runaway cart.

## Pilot first

| Place and cue | Proposed action | Reward, miss and alternative |
| --- | --- | --- |
| **Ch 1 · Lantern Road cache.** After taking the vest, reveal a strip of binding caught deeper in hooked briars. | Reach through the thorns for the binding. Precision 10, optional, one attempt. | Success gives one treated root fiber if equipment recipes ship. A miss scratches the hero for up to 2 HP. Leave the binding to avoid risk. The vest remains guaranteed. Teach the hazard before asking the player to invest in protective gear. |
| **Ch 2 · Crown Den patrol.** At the final warning, two scratchers approach from opposite passages. Cue a narrow gap beside the sign racks before they see the party. | Press into the gap. Agility 10, once per den. | Success lets the party ambush the patrol. Trial hero initiative and an opening hit that ignores basic defense. A miss keeps the ordinary confrontation. Hiding never clears the patrol. Retreat leaves the fight unresolved, and only victory grants rewards. |
| **Ch 5 · Service junction.** During the timber case interlude, an iron band rattles as the bearers lift. A torn strip of wrapping trails behind. | Cross with the noise and catch the wrapping. Agility 11. | Success gives one spare piece of seal-cloth for crafting. On a miss the strip tears away and Mara gets behind the rack. No forced combat or global alarm. Preserve safe waiting and the current ordinary crossing. Resolve the interlude once. If crafting is not available yet, defer this check. |

The [patrol and cache handlers](../../src/App.tsx) are `advanceCrownDenThreat` and `openRoadCacheDialogue`. The [junction narration](../../src/story/chapter5Hallway.ts) and [runtime](../../src/game/chapter5Runtime.ts) already distinguish the lamp on the second hub passage from the timber case on the third. Both require a pre-boss, non-alerted route. The press can be silent, so use the case’s bands as the sound cue.

## Further candidates, in order of fit

1. **Ch 4 · Construction detour 817.** Once the bell cord is wedged, point out splintered braces trapping spare binding. Let the player pull the binding free with Grit 11 for one fiber or leave it. On a miss lose up to 2 HP to splinters. Preserve the rig’s guaranteed warning and every ambush preparation benefit. Do not move the reward into the 811 helm niche or let players collect both branches. Review detour rewards before adding more value to 817.
2. **Ch 5 · Signal deck.** If the signal officer is present and facing the yard, offer a quiet approach while his back is turned. Agility 12 on the final approach, once. Success improves the first hero attack. Trial ignoring basic defense and dodge on that attack only. The officer begins with zero temporary Guard and the hero already acts first. A miss gives the ordinary opening. Retain the direct rush and second-turn warning. Do not allow retreat or reload to grant repeat attempts.
3. **Ch 3 · Cargo Siding.** For players who skipped the loading ledger, show the runner edging toward an escape lane. Before confrontation, offer Agility 11 to move under cover of the crates. Success gives 2 starting Guard, a miss gives the existing unprepared encounter. Direct confrontation stays available. Reading the ledger must remain better, guaranteeing initiative and 4 Guard without a roll. Omit the option for prepared parties and preserve the evidence requirements. Leave the Witness Stones entirely deductive.
4. **Ch 5 · Workshop spring arm.** Once the workroom is secure, show the cord under tension before disabling the feed. Offer Precision 11 to salvage a fitting at the same time. A miss costs up to 2 HP from the recoil while the feed still disconnects. Standard disconnection stays safe. Conscious Moss can wedge the arm safely for the same salvage. Keep the shim and drawer independent. Avoid adding this and the timber case check together until pacing is tested.
5. **Ch 5 · High trail stone gap.** Only if more thorn protection is needed, show snagged bristles behind briars off the trail. Precision 10 to collect one ordinary bundle, up to 2 HP on a miss, or walk on safely. Leave the peaceful high trail safe and keep Rainroot Tusker Bristles special. Preserve the Silverleaf harvest, return recovery, campsite and brewing. Prefer another source if the party already has enough materials here.

## Places to leave alone

- The boar lure, kennel hound, cellar harvest and mural already resolve choices. Avoid stacking another roll. The Folded Map, Rootwater crossing, Listening Mile and Relay Post stair reward reading, exploration or puzzle solving.
- Keep Mara’s lookout choice and shelter scouting informative. The receiving gate and culvert already test entry. The lamp interlude can teach timing safely before the timber case. Keep the records tally distraction, cooling rack and guard-bay peek reliable. Preserve the payoff for the correct tower signal and spare key. Do not roll again on the stairs, at the lock or through the grille.
- Keep the guide shutter’s visible risk deterministic. The player can draw the guards away before lighting it. Do not add checks during the emergency rescue, prisoner release or reunion.

## Equipment and verification

- **Silentweave trial.** Once per encounter, +1 on a tagged concealment action only. Do not stack it with Tilda’s +1 or grant a dodge bonus as well. Show the effective odds. At +3 against 11 this changes 15/36 to 21/36. At +8 it changes 35/36 to certainty. See the [skill review](skill-check-balance-review.md). At most one cloak benefit per scene, with no new benefit for cycling gear.
- **Briarproof trial.** Reduce a thorn or splinter injury by 1 HP. Also prevent 1 damage from each of the first two damaging hits by thorn-based enemies per battle. Test explicit enemy eligibility, show the benefit in the log and prevent equipment swaps from refreshing it.
- For every proposed injury, display the exact risk before commitment, cap loss at current HP minus one, and do not injure a companion. No XP or saleable materials for repeating an action. Save choice, roll, damage and loot together. Old saves past the trigger should continue without retroactive injury.
- Test decline, success, miss, re-entry and reload at 1 HP and full health. Exercise controller buttons, keyboard and map clicks. Check prepared and unprepared cargo, both tunnel branches, quiet and alerted Briarhold, Tilda conscious and down, workshop running and stopped, and no companion. Compare minimum-stat and specialized builds with and without cloaks. Keep all existing safe paths and the uninterrupted journey passing.
