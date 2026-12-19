# Chapter review before owner playtesting

Codex runs this process before presenting a new sequence or substantial change. Scale it to the work. A text correction needs its neighboring beats. A new chapter needs a full route. The owner should spend review time on the creative experience.

## Prepare and inspect

For narrative changes, use the [narrator voice review](narrator-voice.md) during step 3. Include one line to protect alongside proposed changes.

1. Read the [creative guide](creative-and-gameplay-guide.md), current handoff and applicable chapter contract. Identify the specific creative question, last accepted version and facts the player has earned.
2. For a new interaction, build the smallest playable example with representative writing. For a chapter, play the complete schematic route before painting. Include a wrong choice, backtrack, changed room, failed check, recovery, reload and an absent or downed companion where applicable.
3. Read the preceding, current and following beats in sequence. Check location, sightlines, what each speaker knows and the consequence of each action. If the player could meaningfully act sooner, try a concrete action. Leave quiet emotional moments intact. Check objectives, buttons and knowledge on return.
4. Check the actual desktop and phone layout. Watch where focus lands, whether a button is clipped, whether the next action is obvious and whether walking away requires an unnecessary dismissal. Test touch, keys, map markers and Inspect.
5. Exercise combat with ordinary equipment, different tactics and the least prepared plausible party. Diagnose stalled turns and shield renewal before tuning damage. Distinguish a repeatable example from a statistical result.

## The artwork pass is my job

- Start with an accurate reference list. Match each cast member by face, hair, build, age, costume and distinctive objects. Count everyone, including background figures. Pin the map, camera direction, lighting and entry or exit points.
- For each linked sequence write down what stays fixed and what changes. Check the toughest action first. Trace support, grip, fingers, foot placement, line of sight and distance to each prop. Follow cuffs, keys, tools, wounds and clothing across frames. A mirrored camera angle does not switch an injury to the other wrist.
- Compare candidates side by side in the local gallery. Inspect details at original size, then the actual crop and display size. Check icons beside props, map state beside narrative art and alternate states beside each other. A new version can reintroduce an earlier mistake.
- Fix plainly wrong details before showing a new candidate. If the issue involves accepted art, record evidence and propose the smallest correction. Do not silently replace approved work. Retain the original and revision history. Confirm the runtime registry points to the intended version.
- Record the result in the chapter art log with version, adjacent references, observed differences and outstanding uncertainties. Gallery checkboxes are temporary inspection aids. The owner decides taste, identity, emotion and worldbuilding.

## Local tools

Run from the project root with installed dependencies and Playwright Chromium. Generated files live under review-output/ and are ignored by Git. They regenerate locally. No service uploads or new dependencies are needed.

| Command | What it actually checks |
| --- | --- |
| npm.cmd run review:story | Writes pacing.md, attributes.md, skill-odds.md and voice.md from TypeScript. Flags long source passages and shows stat uses with source links. Run node scripts/review/pacing.mjs 200 to change the default 150-word threshold. Inspect dynamic dialogue and branch logic separately. |
| npm.cmd run review:voice | Refreshes just the linked reading list, including short reactions. Apply the voice questions to the surrounding scene. |
| npm.cmd run review:gallery | Builds gallery.html from all Chapter 5 scene bindings and selected earlier comparisons. The file opens directly. Add groups and reference paths in scripts/review/sequences.json. Earlier scene IDs use early/ followed by the unversioned scene stem. New registry formats require an adapter in gallery.mjs. |
| npm.cmd run review:routes | Rebuilds and exercises the gallery, image loading, candidate replacement on group change and viewport fit. Samples early scenes per chapter on desktop and phone, including the two lookout choices across the two devices. Saves routes.md and routes.json. Add more stops in routes.mjs when reviewing a different route. |
| npm.cmd run review:combat | Drives Chromium through the saved alerted Bracken fight using the actual combat engine. Saves combat.md and combat.json. The default is three seeds per tactic. Pass -- 10 for ten per tactic. No items, one party, three attack policies. Inspect the trace before interpreting losses. |
| npm.cmd run review:chapter | Runs all four commands. Check that the command completed before relying on generated reports. This diagnostic run complements the existing release verification. |

## Combat coverage

- `npm.cmd run review:matrix` compares holding each individual attack against adaptive play for all eight races and three companions in each chapter. It produces matrix.md and dominance.md plus machine-readable results.
- `npm.cmd run review:tactics` repeats with recovery, late equipment and target priorities. `npm.cmd run review:focus` checks three named pairings over 100 seeds in key battles.
- Review wins, turn limits, companion knockdowns, equipment and policies before interpreting a percentage. Investigate low-performing pairs, especially with the gear a player might carry from an earlier chapter. Verify problems in-browser. Keep the real journey separate from these combat snapshots.

## Owner handoff

Run `npm.cmd run playtest:journey` to build an isolated copy and walk the illustrated game from New Adventure. The route contains one party and fixed rolls. `npm.cmd run playtest:relay` begins from the Chapter 2 completion fixture and checks the last three chapters. Neither replaces the individual chapter tests. Preserve the distinction between a continuous route, saved entry and the human playthrough.

Give one creative question, a start and stop point, what changed, what was checked, issues caught before showing the work and remaining risks. Keep a save near each difficult repeat. Record defects separately from preferences and new ideas. Monitor repeated corrections and replays of unchanged content. Keep the uninterrupted full-game milestone distinct from sampled checks.

[First application and limitations](../playtest-notes/chapters-1-5-review-pilot.md)
