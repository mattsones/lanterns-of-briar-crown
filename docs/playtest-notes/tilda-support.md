# Tilda and Pocket Tricks at the Crown Table

**Keep Pocket Tricks as it is for now.** Cutting shared Guard from four to three lowers tactical win rates by 23–27 percentage points, including players with no fittings. Reducing the attack die does little to stop repetition. The biggest risk appears when many separate equipment bonuses combine with Support. An order-switching fee cannot address this fixed-order strategy.

## Same Tilda, different commands

Win percentages. Each cell uses all eight races and the same 48 initial seeds per race. Tactical play varies attacks and recovers. Repeat uses Gatehook plus recovery. Spam uses only Gatehook. Companion actions and equipment effects remain active.

| Fittings | Command | Tactical | Repeat | Spam |
| --- | --- | ---: | ---: | ---: |
| None | Attack | 6.3 | 2.1 | 0.0 |
| None | Defend | 0.3 | 0.0 | 0.0 |
| None | Support | 62.2 | 35.4 | 7.8 |
| Three | Attack | 14.1 | 8.6 | 0.5 |
| Three | Defend | 0.0 | 1.8 | 0.0 |
| Three | Support | 79.9 | 71.6 | 22.9 |
| Seven | Attack | 32.0 | 14.8 | 4.9 |
| Seven | Defend | 3.4 | 3.1 | 0.0 |
| Seven | Support | 95.3 | 82.8 | 54.4 |

Pocket Tricks grants 4 Guard to both party members against every incoming hit here while dealing 1d4 damage. Defend weakens one enemy's next hit. Expose that distinction on the order selector, especially while four enemies stand. With all seven fittings, fixed Rowan Defend and Moss Support achieved 98.2% and 92.4% tactical wins under the [same protocol](orders-balance.md), with their own clasps and targeting rules. Their Gatehook-only rates were 4.9% and 6.3%. These party comparisons include target choice and companion differences. The Tilda comparisons above keep targeting constant.

## Counterfactual Support changes

Values are tactical / repeat / spam win percentages.

| Single change | No fittings | Three fittings | Seven fittings |
| --- | --- | --- | --- |
| Live | 62.2 / 35.4 / 7.8 | 79.9 / 71.6 / 22.9 | 95.3 / 82.8 / 54.4 |
| Shared Guard 3 | 36.2 / 16.4 / 2.1 | 56.5 / 49.0 / 3.9 | 68.2 / 57.6 / 22.7 |
| Shared Guard 2 | 8.3 / 2.6 / 0.3 | 19.3 / 15.9 / 2.1 | 38.0 / 32.8 / 3.6 |
| Damage 1d3 | 61.2 / 30.2 / 5.7 | 79.9 / 65.4 / 20.3 | 95.3 / 79.7 / 50.0 |
| Suppress anticipated fitting bonus | 62.2 / 35.4 / 7.8 | 79.9 / 68.0 / 21.4 | 95.3 / 81.5 / 53.6 |
| Subtract 1 more anticipated power | 62.2 / 28.1 / 6.0 | 79.9 / 67.4 / 22.4 | 95.3 / 81.3 / 49.2 |

The last two trials alter only the hero's anticipated hits. The one-point Guard strip is unchanged. Removing a single fitting from the full live Support build produced these Gatehook-only rates. These effects overlap and cannot be added.

| Removed fitting | Spam wins |
| --- | ---: |
| Rootbound Grip | 41.4% |
| Thornbound Edge | 42.2% |
| Ironroot Reinforcement | 43.2% |
| Moonmint Cushioning | 47.1% |
| Sentry Browplate | 49.5% |
| Briarproof Weave | 52.3% |
| Second Thought | 53.6% |

## Reproduction

Run `node scripts/review/orders-tilda.mjs 48` from the project root. Results go to `review-output/tilda-support.json`. The simulator applies experimental variants in memory to the actual turn handlers. It ran 35,712 fights, none reaching the 80-action cutoff. The three core fittings are Rootbound Grip, Briarproof Weave and Thornbound Edge. The seven add the remaining four above. The hero starts at 80% HP with a Hookblade and one Healing Fizzpop, the alerted boss has all four enemies and no preparation, and all characters are level four. Initial seeds match the earlier trial. Actions consume different numbers of rolls. This study does not establish gear availability or optimal targeting. Before changing combat, verify how often seven fittings are affordable and compare changing attack patterns with other weapons under the same recovery budget.
