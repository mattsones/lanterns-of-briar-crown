# Briarhold optional checks

**Keep the guard bluff and records-officer ambush at DC 11.** Raising either target removes five successful rolls out of 36 for both saved loadouts. Specialists lose at most two outcomes at +8 or higher. The change would hit ordinary parties hardest while leaving the strongest builds nearly certain to succeed.

## What changes at the table

The numbers below count passing pairs out of 36. Each cell shows the bonus and passes at DC 11 → DC 12. Tilda must be conscious and recruited to help. The guard bluff receives no aid. Silentweave does not apply to either check.

| Level 4 snapshot | Guard bluff, Charm | Records ambush, Precision | Records with Tilda |
| --- | --- | --- | --- |
| Stonekin, Fortitude, hammer, no cloak | +3 · 15 → 10 | +3 · 15 → 10 | +4 · 21 → 15 |
| Chapter 4 completion save or alerted owner loadout | +5 · 26 → 21 | +3 · 15 → 10 | +4 · 21 → 15 |
| Tideborn, Fortitude, Turnipwood Blade and Giggleleaf Cloak | +5 · 26 → 21 | +4 · 21 → 15 | +5 · 26 → 21 |
| Tideborn, Fortitude, Hookblade and Friendmaker Cloak | +5 · 26 → 21 | +5 · 26 → 21 | +6 · 30 → 26 |
| Tideborn, Spirit, Passage Pike, Giggleleaf Cloak and Stormbell Charm | +8 · 35 → 33 | +6 · 30 → 26 | +7 · 33 → 30 |
| Tideborn, Power, same gear | +5 · 26 → 21 | +9 · 36 → 35 | +10 · 36 → 36 |
| Cloudling, Power, same gear | +4 · 21 → 15 | +10 · 36 → 36 | +11 · 36 → 36 |

Both saves have Rowan and Pebbleknock Hammer. The Tilda column models a companion swap. The owner save is a late checkpoint used for its equipment and attributes only. It cannot tell us which checks the player attempted or what the player wore earlier.

## Why the consequences matter

- **Guard bay.** A player can retreat during the peek. Stepping into view commits the player to bluffing or fighting. Even a successful bluff makes the post suspicious and the door still needs a key. A miss alerts the post and leaves a fight. For a +5 hero, raising the DC increases forced fights from 10 to 15 in 36 attempts. Prefer teaching players the signal alternative before they step out.
- **Records room.** A distracted officer is secured even on a miss. The desk, key route and chart stay accessible. A quiet miss causes suspicion, so a correct front-gate diversion can still work if no other alarm intervenes. A suspicious miss alerts the post and defeats the diversion. The direct confrontation also alerts the post. With +3 Precision, raising the target cuts the chance of remaining quiet from 42% to 28%. With the same attributes, changing the hammer to a Hookblade and bringing Tilda already raises the DC 11 chance to 83%.
- **Next evidence.** Record the first attempt, prior alert, gear, aid and skipped choices on another human route. Keep the separate investigating guard's silent ambush at its existing DC 12. That action is distinct from the records officer.

## Reproduce

Run `node scripts/review/optional-checks.mjs` from the repository root. The [script](../../scripts/review/optional-checks.mjs) enumerated 28,224 checks across 98 snapshots. Eight races × three repeated level-up presets × four equipment sets plus two checked-in saves. The synthetic cases include only the growth and gear relevant to these attributes. They do not estimate how often people choose each build.

The script uses the live [derived stats](../../src/game/stats.ts), [roll resolver and displayed percentage helper](../../src/game/dice.ts), and [runtime transitions](../../src/game/chapter5Runtime.ts). It checks all ordered pairs, ties, downed Tilda, one-shot results and diversion eligibility with the key. The guard handler validates its authored DC, so the DC 12 guard trial compares rolls only. No save files are written. The eligibility rules were read from [Chapter5Spike](../../src/components/Chapter5Spike.tsx) and supplied to the simulation. The script does not render the UI.

**Separate UI follow-up.** At review time [CheckHint](../../src/components/ui.tsx) printed “Tilda” for any positive aid. That can mislabel Silentweave on other checks. Pass the aid name alongside its value so the hint matches the result.
