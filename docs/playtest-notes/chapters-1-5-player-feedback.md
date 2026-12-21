# Chapters 1–5 playthrough notes

## Tideborn playthrough · Chapters 1–5 complete

The player finished all five chapters as a Tideborn, had fun and would play again with a different character and strategy. The player approved the [rocky shoulder campsite](../../assets/maps/rainroot-high-trail-v02.webp) and liked the music and level-up choices.

### Verification after the Tideborn pass

`npm.cmd run verify` completed successfully. The asset audit scanned 248 images, the production build succeeded, and 352 tests passed. The totals were 126 rules, 49 Chapter 1 and growth, 40 Chapter 2, 15 Chapter 3, 25 Chapter 4, 92 Chapter 5 and 5 smoke and soundtrack tests. The separate `npm.cmd run playtest:journey` also passed from New Adventure through the Bramblecross ending.

### Player feedback and follow-up

- At the end of Chapter 5, the player saw Tilda at level 1 with 69/40 XP. Under the approved thresholds, preserve all 69 XP and advance Tilda to level 3 with 69/75 XP toward level 4. Apply earned benefits once, queue the clasp lesson and verify that reloading or swapping companions cannot grant duplicate rewards.

- Combat felt fair. The one difficult stretch was Westroot without recovery. Auntie Lume now shares a one-time meal restoring up to 8 HP per party member. The Chapter 3 test checks that returning after a reload does not grant a second meal.
- The player liked 2d6 and reported no failed skill checks. Keep the dice and review difficulty against actual equipment, companion help and routes. For a DC 11 check, a total bonus of +5 succeeds on 26 of 36 rolls, +8 on 35 and +9 on all 36. Compare optional challenges across builds before changing targets. Keep basic healing recipes forgiving. The automated journey uses fixed rolls and cannot measure failure rates.
- The economy felt good and the player spent mainly on items. The player would like weapon upgrade crafting in a future pass. One proposal is to let Tasmine fit one of two mutually exclusive upgrades using common materials. Preview each effect and test whether either makes repeating a single move too effective. The upgrade design is still open.

### Equipment crafting · Proposed for a future pass

The player wants more collected items to matter, including bristles for armor or cloaks. Start with a few reusable materials and give each more than one use. The recipes below are proposals.

| Source | Current game | Possible use |
| --- | --- | --- |
| Bramble Boar | The combat reward includes a Bubblecap. | Gather snagged bristles at the fence after either resolution. Stitch them into a padded vest or a thorn-resistant cloak. |
| Cellar Skulk | “Broken Shell” mentions treated root fiber but awards a snack. | Bind a weapon grip or stitch a lining. Teach the first recipe at Orin’s forge after the cellar. |
| Briar Knot Warden and Roadwatcher | Both leave seal-cloth in the text. The Roadwatcher also leaves thorn scraps. | Use surplus cloth for a quiet cloak lining or a wrapped grip. Fit thorns to a shield-breaking weapon or a vest that catches an attacker’s first strike. |
| Seal-Forged Sentry | Cargo and Relay Post fights award healing supplies. | Salvage plates to reinforce armor or weight a weapon for breaking Guard. |
| Rainroot Tuskers | Bristles are already an ingredient with no recipe. They arrive late, on an optional route. | Let these substitute for early bristles. Offer a stronger lining back in Bramblecross without locking basic upgrades behind the tusker fight. |

Keep food and healing rewards. Award salvage once per encounter, protect evidence and named story items, and show the trade-off before spending materials. A failed roll should never destroy a unique drop. Test the peaceful route, older saves, and the effect of equipment on repeated attacks and skill-check odds.

### Chapter 4 · Map and Relay Post

- Accept either fold order when the map reaches the correct landings. Reading the poster reveals the guard. After combat the middle of the room is clear floor, and only the doorway offers a return to the Listening Mile.
- Collect the orders and ledger, then walk up from either desk to the signal stair. The ledger and the lookout show different parts of the same painting. The stair leads directly into Chapter 5.
- Keep Tasmine’s smithy out of the side quest list. Recruiting a companion completes the recruitment quest, even if the companion later falls. The journal remembers the player’s “Hide completed” preference.

### Chapter 5 · Briarhold and the return trail

- Coming down from the tower with the spare key and the guards away, reaching the lock offers the unlock action. Trying to walk through a still-locked door offers the action again. The alarm and guard requirements still apply.
- Mara and the companion stay with the hero through the gallery and grille. Their chamber portraits appear on entry and disappear if the party backs out.
- Removed the extra cart hardware, crossed lines on the floor and square in the empty cell. The painted cart, rescue sequence, prisoners and recoverable sabre remain.
- After rescuing Lio, Down or Right from the east aisle reaches the escape door. Down again reaches the cells. Return with Up to the door, then Up or Left to the aisle.
- The high trail now shows a canvas shelter, stone fire ring, stacked wood and log seats below the crest. The route, rest point and brewing interaction are unchanged.

## Hearthhollow and crafting · Implemented

- Hide both the Village Well and Lantern Road pond markers. The well grants 3 XP on first inspection. The first actual pond search gives 3 XP whether or not the player finds a Bubblecap. Leave the painted well, approach, inspection, and first-visit joke intact. Check that it can still be discovered with touch and keyboard.
- Show ingredients held and needed side by side for every recipe, including missing ingredients. Show how many finished items are already in the pack. Update counts after a brew without closing the screen. Include the Potion Shed, Road Camp and Hesta’s two Silver recipes.
- Start rolling 2d6 + Craft at the first crafting station. Make the smallest heals almost certain for Craft 3. Stronger brews should involve some risk without wasting scarce supplies.

### Crafting odds

| Recipe | Target | Success at Craft 3 |
| --- | ---: | ---: |
| Bubbleburst Tonic | 6 | 35/36 (97.2%) |
| Minty Trail Mix (Trail Snack) | 7 | 33/36 (91.7%) |
| Healing Fizzpop | 8 | 30/36 (83.3%) |
| Silver Fizzpop with Hesta’s +2 | 10 | 30/36 (83.3%) after the guaranteed first brew |

Show the odds and consequence before committing. A failed Healing Fizzpop produces a Bubbleburst Tonic. For a missed small recipe, return one of the two ingredients. Preserve Hesta’s first-brew guarantee and protect the base bottle on a missed upgrade. Check that the first crafting lesson can always be completed with the available ingredients, including after a miss.

## Hearthhollow · Bramble Boar · Implemented

- Add a skill check to “Try to draw it away from town.” A miss sends the boar back toward the gate.
- Check — 2d6 + Charm against 9 to lure the boar away by getting it to follow you. Success draws it clear of the square and grants 2 Guard against the first charge. On a miss it doubles back and the ordinary fight follows with no extra penalty.
- Preserve the cut strap clue, the option to back away and the direct fight choice. Remember the roll if the player backs away so the check cannot be repeated for a better result.

## Hearthhollow · Home · Implemented

- A single rest at home should fully restore the hero’s HP. “Rest” replaces the former 6 HP action and shows the recovery.

## Attribute clarity · Implemented

- Use Charm for influencing people or animals, Instinct for anticipating what they will do, and Heart for comforting or earning trust. Apply Charm to the boar lure.
- All twelve stats are visible on the desktop rail. Hover, focus or tap for explanations. Show the attribute, bonus, target and odds on skill choices.

## Bramblecross · Enna and Captain Hollis · Implemented

- Enna asks for eyewitness facts. The player cannot know which town was hit first. Replace the opening of the report with “A bramble boar reached the gate at Hearthhollow with Lio Brindle's courier satchel. The strap looked cut, not torn.”
- Use the requested wording for Hollis. “Edden came back badly shaken. The other two did not come back at all.”
- Update both src/App.tsx and docs/story/chapter-1-story-script.md in the dialogue pass.

## Adventure menu · Companion tab · Implemented

- Remove “Ask companion to wait at the inn” from the Companion tab. The old action immediately dismissed the traveling companion. Keep companion recruitment and switching at the Bramblecross Inn available.

## Root Cellar · Glowcap Cluster · Implemented

- Add a skill check to the careful harvest. Precision target 10 on 2d6 to separate two delicate stems without bursting either cap. Change the choice to “Harvest the cluster carefully.”
- Success yields two Bubblecaps, enough for a Bubbleburst Tonic. On a miss one pops and the player keeps the usual single Bubblecap. Resolve the harvest once and preserve it through reloads. Leaving the cluster alone should not trigger a roll.

## Root Cellar · Route Mural → Chapter 4 · Implemented

- On first studying the hidden route pattern, roll a Wit check. Award the existing 6 XP once regardless of the result.
- Remember a successful reading across saves and grant a practical advantage when interpreting the old route maps in Chapter 4. Make the connection to the Bramblecross mural explicit so the player recognizes the payoff.
- Keep the Chapter 4 puzzle solvable for players who missed the check or skipped the mural. After a successful reading, the player can recall the first fold at the survey table.

## Root Cellar · Companion reactions · Implemented

- Removed the second door question from the Briar Crown Mark screen. The single remaining companion choice names the mark explicitly. Keep the distinct door conversation available at the door or at chapter completion if unheard.

## Chapter 2 · Mara’s role · Implemented

- Replace the four assignments at the Bramblecross gate with a short exchange that gives Mara a voice in the search. Apply this to both departures, including leaving without Ada’s lens. Track departure independently of her assignment so the journal advances.
- Give Mara her assignment once at Three-Door Hollow, where the player can see what needs doing. Make each option provide a distinct benefit the player can see. Check all four outcomes, prevent repeat XP, and keep the puzzle solvable regardless of the choice.

## Chapter 3 · Transfer Checkpoint · Implemented

- Replace “How did Lio manage to mark the cup?” with “Did you see how the knot got there?” The helper has mentioned an unfamiliar knot. The player has yet to see it or learn who tied it.
- Keep the courier unnamed through both questions in either order. Let Mara identify the courier from the knot when the helper shows the cup. Update the Chapter 3 script, player knowledge contract, game dialogue and both browser test paths together.

## Chapter 3 · Westroot Rootmarket · Implemented

- Turn Auntie Lume’s first serving of warm bread into a brief rest. Restore HP when the hero eats, before the questions, without requiring a particular reply or accepting the Rootbread errand.
- Restore up to 8 HP each to the hero and traveling companion, matching the earlier trail shelter. Show actual HP regained, cap at maximum health, and award only once across repeat conversations and reloads.

## Review findings across the five chapters

The review covers six topics, including hidden discoveries. See the [Chapter 2 and 3 review](dialogue-audit-2-3.md) and [Chapter 4 and 5 review](story-audit-4-5.md) for individual branches.

- **Discovery.** Keep the well and pond readable in the paintings. Remove only the marker dot. The underlying buttons, movement, accessible names and Inspect still work. The pond awards XP for the search, so walking past or declining leaves the discovery available. Both locations use their existing progress flags. An older save that already completed a discovery receives no retroactive XP.
- **Attributes.** The rail and character menu explain all twelve attributes. Skill choices show the equipped bonus and success odds, including help from Tilda or Hesta where applicable. Checks triggered by exploring rather than pressing a choice, such as noticing the ambush, report the result when it happens. Chapter 3 uses contextual reactions, investigation and the Witness Stones rather than adding a roll to a mandatory puzzle.
- **Dialogue.** Pibble’s longer answer explains the strap. Both replies still grant his snack. The cellar door and crown mark now offer separate companion questions. The three responses at the Westroot table receive distinct replies from Enna or Hollis before converging on the same briefing. The other two repeated choices removed were the gate assignments and the duplicate listening post exit.
- **Knowledge.** The gate satchel now shows the clean cut, so a player who skips Pibble can describe it to Enna. The hero avoids claiming a sequence of attacks. The report mentions the sigil and mural only when seen. The Transfer Checkpoint and later testimony respect the optional knot discovery. Later objectives follow what the party has seen.
- **Recovery.** Home and Road Camp restore full health. The cellar offers provisions. The Chapter 2 shelter, Lume’s counter and first listening hood in Chapters 3 and 4 each offer up to 8 HP per party member once. Chapter 5 retains first aid, court recovery and the high trail rest. The meal and listening stop do not depend on buying provisions.
- **Delayed payoffs.** The cellar mural carries a usable fold into Chapter 4. At the Chapter 3 ending, only players who saw the cup hear the corresponding identification. The two routes in the Underway already lead to different equipment or information. The signal rig can prepare the party for an ambush. Earlier preparation at Briarhold carries into the rescue.

### Repeatable checks

Run `npm.cmd run review:story` to regenerate the dialogue inventory, handler matches, attribute coverage, skill probabilities, pacing and voice review under `review-output/`. The initial inventory found 496 labeled actions. Four groups shared code. The two baker labels are mutually exclusive. The workshop and guard confrontations change with awareness and location. The remaining pair closes two different scenes. None of those groups presents duplicate choices together. The scanner only identifies candidate similarities. The review also covered handlers built from story data and outcomes saved for later.
