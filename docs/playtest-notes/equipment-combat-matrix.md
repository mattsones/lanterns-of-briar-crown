# Combat review of fittings and companion training

**Implemented after the follow-up trial.** An anticipated Guard-breaking move strips just 1 Guard. The first two uses retain their full effect. An independent Gatebreaker Fitting can still strip up to 3, without stacking. Removing the entire benefit led to seven stalled fights. The one-point version avoided those stalls in the same sample and preserved the measured tactical win rates. The [combat mockup](../planning/combat-preview.html) illustrates the warning under Anticipated hit. The live rule matches stripOne. The comparison used fixed companion orders. Free changes during combat need a separate balance run.

## Controlled trial

Each cell pools 1,152 fights across eight races, three companions and 48 seeds. The level 4 hero starts with a Hookblade, 80% HP, one Healing Fizzpop and Rootbread Respite. The post is alerted, lamps dark, workshop active. Both recovery policies use the same healing rules. Attack only means repeating Gatehook with no hero healing actions. Companions still follow orders.

| Rule tested | Gear | Tactical wins | Gatehook with recovery | Gatehook only |
| --- | --- | ---: | ---: | ---: |
| Original | Unmodified | 64.0% | 45.5% | 13.6% |
| Anticipated attacks lose Guard break | Unmodified | 64.0% | 11.1% | 2.3% |
| Original | Three fittings | 81.6% | 77.1% | 32.7% |
| Anticipated attacks lose Guard break | Three fittings | 81.6% | 27.4% | 7.6% |
| Original | Seven fittings | 95.3% | 88.8% | 56.0% |
| Rootbound Grip reduces Shaken by 1 instead of 2 | Seven fittings | 93.0% | 81.1% | 50.6% |
| Anticipated attacks lose Guard break | Seven fittings | 95.3% | 34.6% | 18.1% |
| Both changes | Seven fittings | 93.0% | 27.8% | 15.8% |

The three fittings are Rootbound Grip, Thornbound Edge and Briarproof Weave. Seven adds Ironroot Reinforcement, Sentry Browplate, Moonmint Cushioning and the current companion's clasp. The Guard rule produced seven stalls with Moss and repeated Gatehook plus recovery in each variant using it. All tactical runs resolved. Make the counterplay visible before adopting this adjustment.

## Broader checks

The main run used 24 seeds per case. These are selected observations from 81,216 fights, separate from the 41,472 controlled trials.

- **Early and middle chapters.** With a companion, full health and standard gear, repeated Pebbleknock Slam won every cellar boss fight and 96.4% at Cargo Siding. Repeated Strike won 94.4% and 24.5% respectively. Against the harder Roadwatcher route, tactical play won 98.1% with a companion and 27.1% solo. Check the hammer against ordinary player budgets before making early enemies stronger.
- **Preparation.** At full resources, solo tactical wins against Bracken rose from 1.6% in the worst alert state to 83.3% on the quiet, prepared route. With an ally these rates were 90.5% and 100%. All repeated attacks swept the return tuskers with Bracken’s Sabre. Treat that encounter as a victory lap or revisit it separately.
- **Equipment.** With depleted supplies and no fittings, party tactical wins against alerted Bracken ranged from 43.1% with the Passage Pike to 66.7% with the Counterweight Maul. The Hookblade scored 63.5%. Adding only Rootbound Grip raised it to 78.1%. Gatebreaker added nothing to a strategy already breaking Guard. Test it with other weapons before deciding its value.
- **Specializations.** With the depleted Hookblade setup, compare level 5 against level 5 on the same command. Bulwark improved wins from 61.5% to 66.7%, Duelist from 10.9% to 14.1%. Trickrunner and Wayhealer had no net effect. Banner Guard and Veilseer each lost one win in 192 trials. Command choice mattered more. For example Tilda on support won 65.6% while attack won 10.9% before specialization. Explain which order activates each path. These figures measure wins in one severe encounter, not the value of healing across an entire journey.

## Reproduction and limits

Run `node scripts/review/training-matrix.mjs 24` and `node scripts/review/training-matrix.mjs 48 --variants`. The first produces `review-output/training-matrix.md` and JSON, the second prints rates in tactical, Gatehook with recovery, and Gatehook only order and writes `review-output/training-variants.json`.

The adapter executes the App's turn handlers with queued timers. Recipes are fitted through the smithy using supplied ingredients. Companions use actual growth thresholds at levels 1/2/3/4/4 across chapters, with separate level 5 trials. These are fresh encounter snapshots. They do not establish acquisition feasibility, rest frequency, player decisions, browser timing or a playable solo story route. Adaptive play explicitly avoids anticipated Guard breaks. Repeated policies never change attacks, even when stalled. The 130 main-run limits all came from those policies. The cutoff is 80 hero actions and counts as a nonwin. Equal seeds can diverge after different actions. Rates are comparative estimates for these specific builds.

## Follow-up on anticipated Guard breaks

**Prefer stripping one Guard on an anticipated hit.** Both partial reductions turned all seven previous stalls into wins, and one Guard kept a stronger incentive to alternate attacks. All tactical outcomes matched the full suppression trial seed for seed.

These 31,104 additional fights repeated the controlled trial with Rootbound Grip at its original strength. Each percentage covers 1,152 fights. The final column counts fights reaching 80 actions across the three tactics. The strip removes at most the available Guard before normal damage, with no spillover to HP and no extra damage on a dodge.

| Guard stripped | Fittings | Tactical wins | Gatehook with recovery | Gatehook only | Limits |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 0 | 0 | 64.0% | 11.1% | 2.3% | 7 |
| 1 | 0 | 64.0% | 13.6% | 2.8% | 0 |
| 2 | 0 | 64.0% | 17.4% | 4.2% | 0 |
| 0 | 3 | 81.6% | 27.4% | 7.6% | 0 |
| 1 | 3 | 81.6% | 38.5% | 8.2% | 0 |
| 2 | 3 | 81.6% | 50.2% | 14.3% | 0 |
| 0 | 7 | 95.3% | 34.6% | 18.1% | 0 |
| 1 | 7 | 95.3% | 46.9% | 21.9% | 0 |
| 2 | 7 | 95.3% | 61.8% | 31.8% | 0 |

The seven limits occurred with Moss, unmodified equipment, and Gatehook plus recovery. The zero-strip control reproduced every original result. These 48 seeds cannot rule out rarer stalls on other builds. Run `node scripts/review/training-matrix.mjs 48 --partial-guard` to generate `review-output/training-partial-guard.json` separately from the earlier reports.
