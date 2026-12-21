# Companion orders at the Crown Table

**Keep order changes free on the hero's turn.** No switching strategy consistently improved wins across loadouts. Cycling through orders to trigger early training bonuses was expensive in lost protection or damage. Keep each first-use benefit tied to the battle.

## Alerted Bracken, win rates

Each entry pools 1,152 battles. Fixed uses Defend for Rowan and Support for Tilda and Moss, the same orders as the [one-Guard review](equipment-combat-matrix.md). The six fixed results reproduce that review at the displayed precision.

| Fittings | Hero policy | Fixed | React | Rotate | Cover |
| --- | --- | ---: | ---: | ---: | ---: |
| None | Tactical | 64.0% | 65.8% | 34.6% | 61.3% |
| None | Gatehook with recovery | 13.6% | 11.7% | 2.1% | 8.9% |
| None | Gatehook only | 2.8% | 2.3% | 0.0% | 2.8% |
| Seven | Tactical | 95.3% | 94.3% | 65.7% | 89.4% |
| Seven | Gatehook with recovery | 46.9% | 46.6% | 25.3% | 47.8% |
| Seven | Gatehook only | 21.9% | 18.2% | 5.0% | 22.0% |

- React favors protection or healing against groups and switches to damage for a finish. It changed an order after the first decision in 51.0% of tactical fights without fittings and 74.3% with seven.
- Rotate cycles Attack, Defend, Support starting with Attack.
- Cover favors damage when the hero can guard independently, then adapts by companion, party health and number of opponents. Its strongest gain on repeated attacks with recovery was Rowan with seven fittings, from 33.9% on fixed Defend to 46.1%. Fixed Attack yielded 36.5% there.
- Tactical heroes change attacks to counter Guard and anticipation. Both recovery policies use the same decision rules for Rootbread Respite and a single Healing Fizzpop. Gatehook only excludes hero healing actions. Passive effects and companion actions remain available.

## What to test next

**Check Tilda's Pocket Tricks separately.** With seven fittings, fixed Support won 54.4% of Gatehook-only fights, 82.8% with recovery and 95.3% with tactical attacks. Without fittings these were 7.8%, 35.4% and 62.2%. The highest Gatehook-only count on the fitted build was Stonekin at 32 of 48. Reactive changes dropped the fitted Gatehook-only rate to 43.5%. A switching cost would leave the strongest fixed strategy intact. Compare the boss-specific Pocket Tricks Guard bonus of four with three, holding all other rules constant, before changing gameplay. Include achievable gear sets and different weapons to check whether this extends beyond the stress build.

## Reproduction and scope

Run `node scripts/review/orders-balance.mjs 48` from the project root. Output is in `review-output/orders-balance.json`. Each printed row lists Attack, Defend, Support, React, Rotate and Cover in order. All six order policies use the same 48 starting seeds for each of eight races, three companions, three hero policies and two loadouts. None of 41,472 fights reached 80 actions.

The simulator executes the actual App turn handlers. Orders update only before a conscious companion's hero chooses an action. Only the command field changes. All battle effects and training state persist. The post is alerted, the workshop active and lamps dark. The level-four hero has 80% HP rounded down and a Gatewright Hookblade. Fittings and growth match the earlier controlled trial. Materials were supplied. These are encounter snapshots without level-five specialization. They do not measure campaign availability, optimal play or every fight. Equal seeds can diverge when orders use different dice.
