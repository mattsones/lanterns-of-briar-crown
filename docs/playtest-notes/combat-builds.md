# Starting moves and equipment

Both [build checks](../../tests/combat-builds.rules.spec.ts) passed in isolation. All eight races using either starting move against each of the five Chapter 1 opponents have zero chance of a full enemy dodge. Enemies have zero Instinct in these encounters. Partial dodges still happen.

## A faster opponent

The Briar Cargo Runner has Agility 5. A starting Human's Strike has a 5% chance of a full dodge. Taking Power raises Precision to 4 and removes that chance. A partial dodge is still possible. Focus Step's Accurate property already rules out a full dodge here.

Each cell gives the mean direct power of **Strike / signature** against the same runner. The mixed level 4 hero took Power, Spirit and Finesse. The last three columns equip only the named weapon on that build. This comparison holds the target constant across levels and gear, regardless of when the weapon becomes available.

| Race | Level 1 | Mixed level 4 | Turnipwood Blade | Gatewright Hookblade | Gatewright Passage Pike |
| --- | --- | --- | --- | --- | --- |
| Human | 5.72 / 5.27 | 7.96 / 7.43 | 8.19 / 7.64 | 9.42 / 8.66 | 8.50 / 8.74 |
| Stonekin | 5.72 / 4.83 | 7.96 / 6.08 | 8.19 / 6.26 | 9.42 / 6.44 | 8.50 / 6.50 |
| Sylvan | 5.77 / 4.87 | 8.03 / 6.13 | 8.27 / 6.31 | 9.51 / 6.50 | 8.58 / 7.57 |
| Emberling | 6.61 / 3.95 | 7.96 / 6.08 | 9.16 / 6.26 | 9.42 / 6.44 | 8.50 / 6.50 |
| Tideborn | 5.75 / 3.96 | 8.00 / 6.10 | 8.23 / 6.28 | 9.46 / 6.47 | 8.54 / 7.53 |
| Cloudling | 6.05 / 5.59 | 8.19 / 6.74 | 8.43 / 7.93 | 9.68 / 8.15 | 8.74 / 8.23 |
| Mossback | 5.72 / 3.95 | 7.96 / 5.14 | 8.19 / 5.29 | 9.42 / 5.44 | 8.50 / 6.50 |
| Moonmark | 5.75 / 4.01 | 8.00 / 5.22 | 8.23 / 5.38 | 9.46 / 5.54 | 8.54 / 5.59 |

The Hookblade favors Strike. The Pike's Instinct helps Sylvan and Tideborn signatures in particular. The weaker direct results for Mossback and Moonmark deserve a multi-turn check that includes weakening and exposure before changing numbers.

The test enumerates every dice combination and weights contact outcomes using their probability on the first attack. Values precede Guard and Shaken. They exclude status effects, healing, weapon actions, companions and follow-ups. These figures cannot predict fight wins.

## Recovery coverage

The [Crown Table browser scenario](../../tests/chapter5.spec.ts#L803) separately checks a defeat at one HP, return to the saved approach, restoring the guide lamp and restarting without the False Order penalty. That test ends on reentry. Winning the rematch and confirming a single reward on the same save remain separate checks. This isolated run used no browser.

To regenerate the comparison in PowerShell, run

```powershell
$env:SHOW_COMBAT_BUILDS='1'
.\node_modules\.bin\playwright.cmd test -c tests combat-builds.rules.spec.ts --output=review-output/build-test --workers=1 --reporter=list
```
