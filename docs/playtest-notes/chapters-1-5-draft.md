# Lanterns of Briar Crown · Chapters 1–5

## Playing the draft

Open [the local game](http://127.0.0.1:4173/) and choose **New Adventure**. If the server has stopped, run `npm.cmd run play` from the project directory. If you want to keep a previous checkpoint, save it in a named slot first. Play through the return to Bramblecross and the private conversation in the watchhouse. There is no need to load a chapter fixture.

The default title, save panel and adventure menu omit development shortcuts. Local developers can opt in at `/?tools=1` on the Vite development server. Old saves retain their keys and completed checks. The illustrated [Finesse card](../../assets/icons/ui/level-up-finesse-v04.png) is the approved fourth painting.

## Verification

- The [playthrough revision](chapters-1-5-player-feedback.md) passed TypeScript, a production build and 125 rules checks. All 223 browser cases passed across chapter runs and targeted reruns, including the two journeys. The asset audit scanned 247 images and is report-only.
- The first browser runs exposed tests that read an old checkpoint instead of saving a slot, two tests that expected the ambush button to contain no skill description, and an earlier level-up following the well discovery. The reruns verified the saved results, accessible skill hints and new progression.
- `npm.cmd run playtest:journey` completed all five chapters on a fresh production build, starting at New Adventure without importing a save. The test uses a Rainroot Human, Rowan and fixed rolls. Seven screenshots record the route under `review-output/journey-check/`.
- This route exposed a lingering objective when skipping Ada’s lesson, a level-up interrupting the reunion, and an outdated goal after the final conversation. The rerun confirmed all three fixes. Saving during the reunion and reloading also preserves the growth choice until the player continues.
- The simulations below cover many more parties and rolls. A human playthrough is still the best check on pacing, whether combat cues are clear, and how the story feels after several chapters.

## What changed

- The [voice review](../planning/narrator-voice-review.md) covers the five chapters and additional prose in the app, menus and rewards. Revisions include the tied cloth, a failed recruitment, the kennel, the runner, the folded map, bridge evidence and the scorched ledger. Protect the jokes in safe places and the quieter reunion.
- The hero can trace a route with Enna, ask about help, take part in the Westroot discussion and search the station with Mara. At Briarhold the hero hoods a lantern, decides who keeps watch and can scout the wagon and water separately. The shelter starts at 75 words instead of 397. At 390 × 844 the first action and first aid are visible on arrival. The water observation can push first aid 35 pixels below the fold.
- [Checks, growth and combat](../planning/character-combat-playtest.md) use 2d6 for skill checks, six named growth options or a custom pair, a growing Strike and a different signature for each race. Attack advice and the battle log explain dodges, criticals, openings and anticipation.

## Balance evidence

The [fixtures](../../scripts/review/scenarios.ts) cover all 24 race and companion combinations in each chapter. Thirteen encounter states and their weapon variants give 58 scenarios and 1,392 party setups. Each trial starts at full health. Growth and nonweapon gear are held constant within each scenario. Companions start at level one, then use Rowan's level-two HP increase as a common estimate. A fixture models a possible battle, without checking how much gold a particular route would leave.

Each of two comparisons ran 81,792 battles over 12 seeds per policy. In each comparison, targeting and orders are the same for fixed and adaptive attacks. Fixed percentages pool every individual attack, including weaker ones. Adaptive percentages describe a scripted strategy. These are simulation results, not predicted player win rates.

| Chapter | Fixed, no healing actions | Adaptive, no healing actions | Fixed plus recovery | Adaptive plus recovery |
| --- | ---: | ---: | ---: | ---: |
| 1 | 87.6% | 97.0% | 97.1% | 99.8% |
| 2 | 66.8% | 96.8% | 95.8% | 99.3% |
| 3 | 22.9% | 99.7% | 36.3% | 100% |
| 4 | 52.8% | 84.8% | 65.9% | 100% |
| 5 | 43.8% | 69.0% | 58.7% | 94.0% |

The first comparison excludes hero healing actions and items. Companion support and racial abilities still work. The second includes recovery, different target priorities and a better supplied late party. Neither running out the 80-action limit nor losing counts as a win. No adaptive run reached the limit. Some fixed attacks failed to get through renewed Guard for 80 actions. Switching attacks is always available.

### What still matters

To check whether the averages hid one dominant attack, we also picked the best repeated move **after seeing the results** for each party and weapon. Both policies could heal. This gives repeated attacks the advantage of hindsight.

| Fight | Best repeated move | Adaptive attacks |
| --- | ---: | ---: |
| Cargo Siding, unprepared | 60.0% | 100% |
| Relay Post | 70.8% | 100% |
| Crown Table, alerted | 51.1% | 84.3% |
| Crown Table, alerted with lamp and workshop prepared | 61.6% | 90.6% |

- A simple attack remains an effective lesson in the cellar. Routine wildlife and some prepared encounters can still be won with a favorite move. Repeating an attack is deliberately costly against trained defenders. The comparison flagged 550 of 1,392 setups where at least one repeated attack did unusually well. This includes easy encounters. The [screening criteria](../../scripts/review/dominance.mjs) include survival, turns and HP.
- A separate 100-seed comparison used Human with Rowan, Sylvan with Tilda and Mossback with Moss. It covered the Cargo Siding, Relay Post and both alerted Crown Table preparations with early and late weapons. Across 16,500 battles, adaptive attacks with recovery won 100%, 99.8% and 84.8% respectively by chapter. Repeated attacks with recovery won 38.1%, 29.2% and 21.1%.
- A Human with Rowan still has a difficult alerted Crown Table with the original hatchet. The adaptive policy won 21 of 100 unprepared and 52 prepared. The hammer reached 77 and 88. The hookblade reached 88 and 97. The lamp, workshop and weapon choice matter. Check whether players understand those advantages before the fight.
- Across all races and weapons in the 12-seed tactical comparison, Rowan's unprepared and prepared Crown Table results improved from 59% and 72% to 67% and 82% after Shielding Step began displacing Guard. Tilda reached 91% and 92%, Moss 95% and 98%. Rowan still takes careful play, especially with older equipment. Preserve this difference for the human read on difficulty.

Run `npm.cmd run review:matrix`, `npm.cmd run review:tactics` and `npm.cmd run review:focus` to rebuild the reports under `review-output/`. The runner extracts the game’s live turn functions and processes scheduled callbacks in order. Real browser play remains necessary to test input, animation timing, transitions, progression and saves.
