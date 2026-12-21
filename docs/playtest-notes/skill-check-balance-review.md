# Chapters 1–5 · Skill-check balance review

**Recommendation.** Keep 2d6, current early targets and assisted brewing. Test a small increase on select late optional actions before changing the whole game. The Tideborn player recalled no misses. We do not have that run’s individual checks, equipment history or skipped actions. This review uses code and exact dice counts. The fixed-roll journey is useful for continuity but cannot measure difficulty.

## What a Tideborn actually rolls

The game starts each attribute at 3. Tideborn gains one each in Heart, Charm and Instinct. Brynn’s request adds one Heart and restoring the shrine adds one Will. Each level-up adds one to two distinct attributes. Equipped bonuses stack across slots, then eligible companion help adds to the roll. Ties pass. The minimum roll is 2, so a +9 total bonus guarantees DC 11.

| Total bonus including help | DC 10 | DC 11 | DC 12 | DC 13 |
| --- | ---: | ---: | ---: | ---: |
| +3 | 58% | 42% | 28% | 17% |
| +4 | 72% | 58% | 42% | 28% |
| +5 | 83% | 72% | 58% | 42% |
| +6 | 92% | 83% | 72% | 58% |
| +7 | 97% | 92% | 83% | 72% |
| +8 | 100% | 97% | 92% | 83% |
| +9 | 100% | 100% | 97% | 92% |

These are rounded counts of passing outcomes among all 36 pairs. A flat +1 at DC 11 lifts a +4 hero from 21 successes to 26 out of 36. Prefer situational equipment upgrades over another always-on attribute point.

## Where difficulty comes from

- **Chapter 1.** The optional boar lure starts at 30/36 for Tideborn Charm against 9. Cart, shrine, watchhouse, recruitment, mural and harvest checks use 10. Without gear or growth a Tideborn has 21/36 on the Wit mural and 26/36 on Instinct at the cart. Rowan’s Heart recruitment after Brynn reaches 30/36. A recruitment miss still allows joining and costs the 5 XP bonus. A failed harvest still yields one Bubblecap. At Craft 3, Bubbleburst Tonic succeeds 35/36, Minty Trail Mix 33/36 and Healing Fizzpop 30/36. Raising the Fizzpop target from 7 to 8 doubles misses from 3 to 6 per 36 outcomes. A miss still makes a 4 HP tonic, so the average healing available per attempt falls from 9.5 to 9 HP before equipment bonuses or overhealing.
- **Chapter 1 ending and Chapter 2.** The cellar crown clue uses Will 11. The kennel hound uses Heart 11. A Tideborn with Brynn’s bonus, Friendmaker Cloak and Lantern Pin has Heart 7, passing 33/36 before growth. A miss leads to a fight.
- **Chapter 3.** Story progress relies on investigation and the Witness Stones. There is no standalone mandatory skill roll here. Preserve that variety.
- **Chapter 4.** The optional ambush search uses Instinct 13. Tideborn starts at 10/36. The Passage Pike and Old Waykeeper Helm each add 2, reaching 30/36 with both. This rewards preparation. A miss leaves an ordinary ambush.
- **Chapter 5.** Most checks use 11. A Tideborn with that same equipment passes the unlit brake 35/36 and hiding with conscious Tilda 36/36. Tilda adds one only when hiding or ambushing the investigator or records officer. The silent investigator ambush uses 12, while the records officer uses 11. With no Agility investment workshop stealth still passes only 15/36. The receiving bluff and guard bluff use Charm, so a cloak and three Charm increases take a Tideborn to +8 for both. The ordinary gate, culvert, workshop, guard and investigator checks are route-dependent. Lighting the guide lamp avoids the brake check. An unlit miss risks up to 4 HP but cannot kill the player or prevent rescue. Hesta intentionally guarantees the first Silver Fizzpop. Later brews add 2 against 10, passing 30/36 at Craft 3.

## What to test next

1. **Separate outcomes.** The roll resolver and displayed odds agree. No blanket automatic success was found. The broken cart’s “Look for ownership marks” rolls afresh on each visit, unlike the tracked cart inspection. It only changes descriptive text. Save its first result or remove that repeat roll. Check whether closing the hound’s failed dialogue can also permit retries before combat.
2. **Compare like routes.** For test runs only, record first attempts by action, chapter, base stat, equipment, aid, DC and outcome. Count skipped checks, guaranteed recipes, reviews and automatic story benefits separately. Compare a low-investment build, a typical save and a specialist. Five independent 35/36 checks all pass about 87% of the time. Five 21/36 checks all pass about 7% of the time.
3. **Trial only.** Compare DC 11 and 12 on the optional guard bluff and records-officer ambush. At +6 the pass rate changes from 83% to 72%. At +3 it falls from 42% to 28%, so check whether low-stat parties can still take a quiet alternative. Keep receiving entry, workshop stealth and rescue unchanged for the comparison. Do not raise all targets based on one run.
4. **Regression coverage.** Enumerate all 36 die pairs for each target and verify displayed odds, ties, equipment swaps and aid with a downed companion. Test first brew versus subsequent brews, concealed ambush failure, and save/reload after each one-shot success and miss. Preserve completed legacy results.

Code reviewed includes [dice](../../src/game/dice.ts), [equipment](../../src/game/stats.ts), [items](../../src/data/items.ts), [growth](../../src/game/growth.ts), [Chapters 1–4](../../src/App.tsx), [recruitment and watchhouse](../../src/components/modals.tsx), [Chapter 5 targets](../../src/story/chapter5.ts), [assistance and rescue](../../src/components/Chapter5Spike.tsx) and [brewing](../../src/game/chapter5Progress.ts).
