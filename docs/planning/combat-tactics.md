# Combat choices across Chapters 1–5

**Goal** — The boar can teach a child to attack. By Westroot the player should be able to explain why changing a target, timing a move or giving a different order helped. Keep a simple route through ordinary encounters. Preserve the value of preparation and a well-built hero.

This is an inspection of the current rules and a proposed test protocol. The thresholds below are investigation prompts. They are provisional until we have playtest evidence.

## What to compare

Run all eight races with Rowan, Tilda and Moss in each chapter. Report 24 pairings per chapter, 120 across five before varying gear, growth, encounters or seeds. Label hypothetical parties separately from reachable saves. Add solo and downed-companion recovery cases. Use the same starting state, seeds and supply limits for each comparison.

1. Repeat Strike, then the signature, then each available attacking skill individually. Always attack the first living foe and keep the companion order fixed. Count every loss, stall and fallback. Record turns, HP left on both characters, knockdowns and consumables.
2. Hold the attack fixed but allow intelligent targeting. Then hold targeting and companion behavior fixed while varying attacks. Finally add responsive orders, healing and preparation separately. This distinguishes a weapon that wins by itself from one that rewards thoughtful targeting.
3. Compare each fixed move with the best tested mixed strategy on the **same** pairing and equipment. Log the actual move sequence. A strategy that selects one move all fight supplies no evidence for switching. Inspect failed tactical policies before concluding the game lacks depth.
4. Screen broadly, then replay concerning matchups over at least 100 seeds and reproduce a representative case in the browser. Flag a repeated move winning at least 90% of trials across multiple later major fights with no material cost in turns, HP or supplies. Also investigate a pairing losing over 20 percentage points more often than its chapter median. Report counts and failed seeds. Never adjust difficulty from a pooled win rate alone.

## Questions for each chapter

| Chapter | Comparison and desired evidence |
| --- | --- |
| 1 | Let basic attacks win against the boar. Check the Warden's 5 Guard with and without the hammer. A starter weapon must still work. Compare Scrappy Chop on matching and ordinary targets. No full enemy dodges. |
| 2 | Run both Roadwatcher versions. Compare removing the Scratcher first with leaving it to protect allies. Record whether the extra foe costs a turn or supplies. Keep recovery possible on the harder route. |
| 3 | Fight the Cargo Runner and Seal-Forged Sentry in both orders. Check whether accuracy helps against the runner and Guard breaking helps against the sentry. Check the runner's story outcome separately from combat victory. |
| 4 | Compare the carried hammer and all three gate tools against tunnel rats, the hard ambush and the Relay. Expect a reason to favor different tools. Verify the chapter remains beatable without shopping. |
| 5 | Check the alarm deadline, then prepared and alerted Crown Table fights. Compare the first target, Guard timing, healing versus saving a revival and responding to Shaken. Record the alarm state even on victory. Test defeat, preparation, retry and a single reward on the same save. |

## Highest-value checks before tuning

- **Cloudling.** Base Precision is 4. The highest [standard enemy Agility](../../src/game/contact.ts) is 5. A full dodge requires a gap of 2, so an unpenalized Cloudling never triggers Guststep's full-to-partial conversion against these foes. Test a gentler partial dodge on Sweeping attacks before adding enemy evasion. Keep the two-die consistency.
- **Human and Sylvan.** Focus Step's accuracy stops helping when ordinary evasion reaches zero. Leafstep avoids only the one-point basic defense. Compare each with Strike after level and equipment increases. Show the player when precision or piercing actually helps.
- **Stonekin, Mossback and Tideborn.** Compare Bash against groups, Slam before a strong attack versus a nonattacking brace, and Turning Tide with a wounded versus healthy ally. Hero Guard applies against each incoming attack. Track useful healing and damage prevented, excluding overheal and wasted weakness.
- **Emberling and Moonmark.** Both leave a bonus consumed by the next connecting attack, including a companion's. Record who spends it. Compare repeating the setup with a strong follow-up and a target switch. Try a bonus for a *different* follow-up only if repeated setups dominate.
- **Weapons.** [Passage Gatehook and Sightline Thrust](../../src/data/skills.ts) both roll 1d10 with mixed scaling. Gatehook clears temporary Guard. The pike cannot be dodged. Check whether the maul's Heavy drawback survives Precision growth and whether the hammer still has a niche. Preserve the [30–34 gold economy](../story/chapter-4-vertical-slice-contract.md#gatewright-weapon-economy). Bracken's Sabre is a post-fight reward. Its Measured Cut description implies piercing enemy Guard, while [temporary Guard still absorbs it](../../src/game/battle.ts#L69). Clarify that distinction.

Start with readable enemy intent and situational advantages. If a move dominates, test one change at a time, such as moving part of its damage bonus onto a visible guarded target. Avoid blanket repetition penalties, forced rotations or extra misses. A player who spots the same opening twice should be rewarded for using it twice.
