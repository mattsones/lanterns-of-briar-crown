# Character and combat playtest

This is a first balance pass after the Chapter 5 lock. The owner chose 2d6, the six growth pairs and the two-distinct-attribute rule. Other numeric settings below are tuning candidates. Existing heroes keep earned stats, HP and saved check outcomes. Recalculate attacks from level, race and equipped stats at play time.

## Checks

Roll two six-sided dice, add the full equipped attribute and any help, and meet or exceed the target. Read the two faces and the result in the check summary. An attribute of 4 and rolls of 3 and 4 meet target 11 exactly. Tilda adds 1 to the eligible stealth actions while conscious. Hesta still guarantees the first Silver Fizzpop and adds 2 on later attempts. Both Briarhold bluffs use Charm and sneaking in the workshop uses Agility.

| Difficulty | Target | Attribute 3 | Attribute 4 | Attribute 5 |
| --- | ---: | ---: | ---: | ---: |
| Routine | 10 | 58.3% | 72.2% | 83.3% |
| Standard | 11 | 41.7% | 58.3% | 72.2% |
| Hard | 12 | 27.8% | 41.7% | 58.3% |
| Very hard | 13 | 16.7% | 27.8% | 41.7% |

Targets of 10 and 11 in the old rules become 10, old 12 becomes 11, old 15 becomes 12 and old 16 becomes 13. The [odds generator](../../scripts/review/skill-odds.mjs) enumerates all 36 combinations. High attributes can guarantee easier results. A failed check still needs a path onward.

## Growth and combat

- [Six presets and Customize](../../src/data/character.ts) give +1 to two different stats. Review the preview and confirm. Each level gives 4 current and maximum HP plus 2 more if Vitality is selected. No retroactive award.
- [Strike and signatures](../../src/game/heroMoves.ts) improve at levels 3, 5 and 7. Strike starts at 1d6 plus 2 plus half Might rounded down. Keep that scaling initially to avoid overwhelming gear. Compare against full Might before locking balance. Cloudling rolls two dice as a single attack.
- Human Focus Step uses Wit and Precision. Stonekin gains Guard. Sylvan pierces the ordinary defense penalty. Emberling and Moonmark set a bonus for the next hit, including a companion hit, with Keen on Moonmark. Tideborn heals a conscious ally or the solo hero. Cloudling prevents full dodges and preserves three quarters of the roll on a partial dodge. Mossback weakens the next attack.
- [Evasion and criticals](../../src/game/contact.ts) apply once per attack. Equal Agility and Precision give a 10% partial dodge. Each point of difference changes total evasion by 5 percentage points within 0–45%. At a lead of two or more, 5 points of evasion become full dodge. The same defender cannot fully evade consecutive hits. Starting foes have no critical chance and cannot fully dodge standard starting builds.
- A partial dodge prevents critical hits and leaves half damage before Guard, or three quarters for Sweeping attacks. On a clean hit, Instinct gives one percentage point per point up to 10%. Critical damage is 150% rounded down. Accurate improves effective Precision by 2. Heavy reduces it by 1. Sweeping and Unerring prevent full dodges, and Unerring also prevents partial dodges. Keen gives 3 additional critical percentage points within the cap. Devastating doubles critical damage. See the expandable Attack guide in battle.
- Grit 5, 7 and 9 resist 1, 2 and 3 points of Shaken. Heart 4 and 8 give Moss’s Field Mending 1 and 2 additional HP for both recipients at the Crown Table. This is a trial specific to the boss support profile.
- The unprepared Moss replay for seed 11 exhausted its two companion items in the opening exchanges. Moss fell on turn nine with the hero at 48 HP. The updated replay conserves the second item for revival and still uses the same gear and two-item limit. All six Moss replays passed with this strategy. This does not guarantee victory for other policies.

## Tactical responses

Trained enemies remember the last two attacks the hero aimed at them. A third identical move deals half power before defense. The attack button warns the player while this applies. A different attack resets that enemy’s expectation. Other party members, healing and target selection leave each foe’s memory alone. Early enemies and wildlife remain forgiving.

When a trained enemy gains Guard after a different attack, the hero’s signature can break it. Watch for the green opening on the move. Guard-breaking equipment still works on the first hit. At the Crown Table, a conscious Rowan under Defend Me pushes aside up to two points of existing Guard on connecting attacks that do not already break it.

## Test and review

Use the [parallel plan](parallel-development.md) for ownership, the [art catalog](../art/character-combat-art-catalog.md) for visuals and the [Briarhold sequence](briarhold-approach-actions.md) for the new opening. Try a level-up with two different combinations, examine a signature against an evasive target, check the log after a dodge and try both lookout choices. Check the optional shelter actions in either order and try leaving without scouting. See the [combat results](../playtest-notes/chapters-1-5-draft.md) for measured limits.
