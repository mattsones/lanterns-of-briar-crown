# Chapters 1–5 · first review using the new tools

Game baseline c1afa0f. This was a review of existing work. Gameplay, art and approved story text remain unchanged. The owner especially wants to avoid spending creative review time on artwork continuity defects.

## Findings to act on first

1. **Test one earlier action in the Briarhold approach.** At 390 × 844 the first button extended 1,042 CSS pixels below the viewport bottom after arrival. At 1440 × 990 the gap was 285. The 396 words in the source scan match the displayed passage. After Mara says she is trying, let the player approach the ridge before discovering the patrol and shelter. Preserve the story complexity. Compare before and after at both sizes.
2. **Inspect Chapter 3’s resolution and Chapter 4’s map discovery next.** A 306-word Split Hall passage and 255-word map description deserve a read in context. Try an invitation to examine the map at the point of discovery. Keep the solution with the player. Check whether the speaking roles and emotional payoff in Split Hall already justify the length.
3. **Review the weakest growth paths.** The source scan identified 23 direct checks or check configurations. It found no direct check or skill using Agility or Charm and only Counterweight Drop using Grit. Trial Charm for a bluff and an earlier Craft option before distributing extra checks. The absence of a literal check in Chapter 3 does not imply the absence of meaningful choices.
4. **Revisit basic attacks and companion survival before setting new numbers.** In the owner’s alerted Bracken save, all three tactics used Rootbread Respite whenever ready, attacked in the same priority order and spent no items. For seeds 11, 23 and 41, mixed attacks won all three, hammer won two and Strike won none. Rowan was down at the end of all nine. Seed 41 makes a useful side-by-side replay. Do not tune the boss on this small sample. Compare ordinary item use and the existing preparation and companion tests before deciding whether to change anything.

## What was actually inspected

| Early scene | Displayed words | Enabled actions | First action below visible bottom on phone |
| --- | ---: | ---: | ---: |
| Hearthhollow dawn | 86 | 1 | 0 px |
| Bramblecross briefing | 173 | 4 | 0 px |
| First Westroot Gate | 108 | 3 | 0 px |
| Westroot Lower Gate | 93 | 2 | 32 px |
| Approach to Briarhold | 396 | 1 | 1,042 px |

Each scene was opened separately. The measurement covers the first enabled button and excludes floating controls. A visible button does not mean the entire text fits. The source scan flagged 29 passages at 150 words or longer, including branches and four shared passages. This is an editorial shortlist, not a required edit count.

## Continuity review

Compared 13 groups with 40 distinct scene bindings, including all 29 in the Chapter 5 art registry. Reviewed adjacent images at comparison size. The tool verifies files and display behavior. Codex must still judge the pictures and inspect fine details at full size for new work.

- **Evidence, doors, Split Hall and Listening Mile** — the sketch preserves door order. The debate and resolution reuse the chamber with changed posture. Mara carries the lantern on the same side at both listening posts. Keep the differences between separate posts.
- **Gate, guard bay, records and workshop** — the one-guard variant retains the empty chair and green light. The paired records pictures retain desk and lamp. Compare the wash-yard chain with the wrist dressing at full size for any future revision. The sequence requires tracking the lead separately from the cuff.
- **Signal tower, cart and court** — distinguish the guide shutter from the three signal lamps. The grille, rescue and reunion share a cart with a rolled bundle. The open cuff on the floor is visible in the reunion. The court to dawn transition changes light and distance. Keep the cast list with the scene.
- **Rainroot and homecoming** — treat the high trail and hollow as alternatives. The bridge and welcome show the siblings together. The final case reading uses a different group. Cross-check all four people against their portraits before changing this image.
- **Record mismatch** — the historical numbered list records Crown Table v03. The current registry uses v04. Record the production version separately from historical approvals. No evidence here that v04 should be rolled back.

## Evaluation before Chapter 6

Keep the adjacent-frame gallery and replay traces. The rendered comparison caught a flaw in the first measurement, which treated visible buttons outside a scroll panel as clipped. The corrected tool checks whether the action is inside that panel. The first full review command and a second route run passed. Asset checks, build and 112 rule tests passed. This pilot did not run the full 299-case release gate or the uninterrupted human adventure.

For the next change, measure the same route before and after. Record continuity defects caught before presentation, repeated corrections and creative changes separately. A real reduction in owner effort can only be judged after the next candidate review. Expand the combat scenarios and route samples before treating either as representative of the full adventure. See the [review process](../planning/chapter-self-review.md).
