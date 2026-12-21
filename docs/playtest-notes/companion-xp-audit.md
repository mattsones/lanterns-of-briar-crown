# Companion XP through Chapter 5

These are calculated routes under the current working rules, not recorded player runs. They assume recruitment before the cellar, a successful +5 trust check per new recruit, and a conscious active companion for every award. Levels 1–5 begin at **0, 20, 45, 75 and 120 lifetime XP**. A level 3 companion has a lesson pending. Level 5 unlocks a specialization choice.

| Cumulative XP | Ch 1 | Ch 2 | Ch 3 | Ch 4 | Ch 5 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Quiet, same companion | 13 | 49 | 63 | 95 | 131 |
| Combat-heavy, same companion | 25 | 61 | 75 | 107 | 175 |
| Quiet, swap at the Bramblecross inn after Chapter 1 | 13 | 41 | 55 | 87 | 123 |
| Same swap, no trust bonus for the new recruit | 13 | 36 | 50 | 82 | 118 |

Swap rows follow the active companion. The first companion keeps 13 XP in reserve. A recruit with a failed trust check can still join. Losing one 8 XP victory while downed also puts the second companion in the 123 XP example below level 5.

## Reward ledger

| Chapter | Quiet route | Combat-heavy changes |
| --- | --- | --- |
| 1 | +13 from trust and the cellar Warden. Skip the optional Skulk and mural. | +12 more from the Skulk and a successful mural read. Both routes recruit after the boar and road fights. |
| 2 | +36 from Roadwatcher, patrol, hound, signworks guard (8 each) and opening the Westroot Gate (4). | Fighting the hound replaces calming it for the same 8. A patrol ambush still requires victory. |
| 3 | +14 from Witness Stones (6) and Cargo Siding (8). | Same. |
| 4 | +32 from the Folded Map and Lio’s message (4 each), plus wildlife, ambush and Relay Post (8 each). | Same. A larger encounter still pays once. |
| 5 | +36 from the signal officer (8), unlocking the inner post (8), Bracken (8), freeing Lio (6) and gathering captives (6). Use the culvert, quietly secure records, bypass workshop combat and take the high trail. | +32 more for fights at the receiving gate, records desk, workshop and tusker hollow. Fighting at the inner door pays only the shared 8. Excludes an intentional wrong signal to attract an investigator. |

## Implications

- **Level 5 is already reachable.** The quiet route reaches 119 after Bracken and 125 when Lio is free. Combat-heavy play reaches 123 after two Chapter 5 victories, potentially before Bracken. Pause specialization prompts until the emergency is over. Test both with and without a specialization in the boss simulation.
- The quiet recruit reaches level 3 at the Chapter 2 gate. If the lesson should happen around Chapter 3, offer it at the next genuine rest. Do not require a return to the inn. A 69 XP legacy save should start at level 3 with a pending lesson. Never infer missed historical awards from completed flags.
- The biggest disparity is Chapter 5. Before adding further XP, consider **replacing** the 8 XP battle awards for entry, records and workshop with one shared award per resolved objective. Reward commitment rather than repeated visits, temporary bypasses or deliberately raising suspicion. Test eligibility after a companion goes down, swaps, retreat and reload.

Sources: [recruitment](../../src/components/modals.tsx), [battle and milestone awards](../../src/App.tsx), [rescue milestones](../../src/game/companionMilestones.ts), [growth](../../src/game/companionGrowth.ts), [journey](../../tests/journey.spec.ts) and [Briarhold route](../../tests/helpers/journey5.ts).
