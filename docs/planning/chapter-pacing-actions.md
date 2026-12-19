# Chapters 1–5 · where the player can act

**Draft in play.** The approach now starts with 72 words. Both lookout roles lead to a 75-word shelter arrival, down from 397 words. On a 390 × 844 phone the first action and first aid fit without scrolling on arrival. After tracing the water with the sampled companion, first aid takes 35 pixels of scrolling. Both scouting orders are available, and the party can leave at any time. The notes below preserve the design proposals. Use the current game for final wording.

## Chapter 5 · scout from the shelter

Use the existing [climb and overlook copy](../../src/story/chapter5Narrative.ts) and [movement and recovery controls](../../src/components/Chapter5Spike.tsx). Keep this stop optional. The party has earned the right to walk away.

### Arrival

Replace the climb result and the repeated arrival description with one short beat beside the current illustration.

> At the loose stones you hold out a hand. Mara takes it and plants her boots where yours found firm ground. You slip through the empty doorway together. Most of the roof has fallen in, but a dry pocket remains behind the wall.
>
> Below, a wagon creaks toward the gate. Water glints beneath a low window. A heavy clunk rattles the frame. Mara peeps over the stones. “Which bit did you want to watch?” she whispers.

Show two scouting actions followed by **Give the party first aid (restore HP once)** when available. Keep the map and normal movement available throughout. Do not add a separate Continue button.

### Watch the wagon at the gate

> Men unload poles and folded canvas beneath lantern brackets hooded in thorn-shaped iron. A second driver tests his wheels by lamplight. “Last load before first light,” a man calls. “Get those screens fitted.”
>
> A worker waits with a bundle on his knee, watching three narrow shutters above the yard. A gleam of color appears behind one. He shoulders the bundle and moves. For a few steps the wagon hides the approach from the guards.

Let a conscious Tilda give her existing whispered observation about the guards checking bundles, tallies and each other. Keep her last line, “Very thorough. We should aim to be none of those things.” It lands because the player has just watched the routine.

### Trace the water beneath the window

> A thread of water slides between pale stones and disappears beneath the station wall. You follow the channel downhill with your eyes. The guards’ lamplight sweeps the wagon track twice. Both times it falls short of the water.
>
> Mara leans close. “Long way round,” she whispers, “but I’d rather have wet socks than an audience.”

Use Rowan’s existing protective aside or Moss’s observation about wax crumbs and thorn cord here. If Moss identifies the stream, let him make the discovery in place of the first sentence. Keep the clue visible with no active companion.

### Interaction and safeguards

- Either observation replaces the current paragraph. Keep both observation buttons available for review, with the current one selected. First aid and movement remain independent. A player can observe both, either or neither. No forced return to the initial description.
- The first-aid action keeps its existing once-only flag and full-party healing, including a downed companion. Show the treatment result once. On replay, one sentence about the bandages suffices. Never reapply healing to reopen an observation.
- Keep the current map position. The existing descent to the ridge still reveals both routes even if the player leaves immediately. Do not jump from the shelter to the gate or grate. The actual entry choices, checks, companion bonuses and alert changes belong at their existing locations.
- The window, light and water are observable. The shelter cannot establish the function of the room, the color code, a working entrance, guard count or prisoners’ locations. Keep the gate’s deadline audible as flavor. The Relay has already established the deadline for everyone.
- Keep Inspect and ordinary departure. Save or restore the displayed observation without changing the chapter’s progression. A legacy shelter save with the old climb result should show one arrival, never both. A return visit after first aid must not repeat the climb.
- Verify both lookout choices into this stop. Test immediate departure, both scouting orders, first aid before and after scouting, reload at each beat and returning from the ridge. Sample each companion, a downed companion and solo. On a phone, check that the player can find first aid as well as the first scouting button.

## Chapter 1 · let the player trace the missing road

[Westroot lead](../../src/story/chapter1.ts#L159) · 241 words before companion commentary. Break when Enna has laid out the public map and described the root, lantern and storehouse marks. Move the next discovery into the player’s hands.

**Trace the marks west from Bramblecross**

> Your finger follows the public road until the ink runs out. The older marks carry on. Hollis sets the cracked lantern beside the last one. “An old surface cut, west of town. I expect the brambles have had it to themselves for quite a while.”

Keep Enna’s uncertainty about who or what moved west. Finish with the existing directions to Mara, Edden and Ada, companion comment and closing choices. Only the existing closing choice should start the next chapter. Preserve the chain of evidence and leave the space for Edden’s account empty.

Optional **Wit** flavor could let the hero notice that the symbols belong to several kinds of record. Enna still provides the necessary explanation. At the earlier satchel, consider **Untie the blue string** only if the order and note are separated from the reward transaction. Leave Mara’s pear-roll note and the realization that Lio expected to come home together.

## Chapter 2 · ask a question before Enna answers it

The [Watchhouse briefing](../../src/App.tsx) displays 173 words in the rendered sample. It already offers four actions. Move the existing **What exactly is Westroot?** earlier, just after Enna sets out the records. The player may already remember the answer from Chapter 1. Let a returning player move straight to **Who can help us follow Lio?**

> Enna leaves a space between the map and the old marks. “Edden’s account goes here when he’s ready. Mara knows how her brother leaves a message. Ada can tell us when a Willow mark is pretending to be one.”

Preserve the current recruitment, briefing and visit conditions. Show no drawing or drawing-specific questions until Edden hands it over. A **Heart** opportunity could let the hero ask how Mara is coping. Always allow a kind response. Keep the existing banter in Edden’s drawing review.

Leave the [152-word threshold ending](../../src/story/chapter2.ts#L372) intact. Mara correcting “knew” to “hoped,” the reply and the three taps belong to one moment. Another button here would interrupt the discovery.

## Chapter 3 · let the player ask what the agreement changes

[Split Hall resolution](../../src/story/chapter3.ts#L276) · 306 words plus the chosen response. After the benches erupt and Bramwell raises his hand, offer two ways to ask the question already on the room’s mind.

- **Ask who can cross the First Gate now.** Bramwell begins with the named account, confirmation, sanitation and witnesses. He sets his hand beside the false seal to explain why Bramblecross needs a way to answer.
- **Ask how the two towns will catch another false seal.** Bramwell starts with the shipment neither town checked against the other’s records. He follows with the safeguards that remain at the gate.

Keep both facts in either answer. Use the already chosen recipient for Quill’s warning. A **Charm** opportunity could let the hero draw a question from a worried resident. Do not turn the compact into another vote or grant a second reward.

Leave Bramwell admitting Noma was right, Noma’s dry reply, Quill taking the message and Mara sharing bread together. Likewise, keep the two opposing personal accounts at the Hold Bell together. Review the different Split Hall arrivals separately. The source scan counts mutually exclusive versions.

## Chapter 4 · discover the fold with Mara

[Folded Map briefing](../../src/story/chapter4.ts#L104) · 255 words before the discarded sheet. Stop when the three shutters and single selector are visible.

**Search the keeper’s table with Mara**

> You lift the top sheet by its least crumbly corner. A small drift of dust settles on your boots. From somewhere beneath the table Mara whispers, “I’ve found Lio’s mark. Come down here.”

**Look under the lip of the table**

> Beside the mark, two edges of a scratched rectangle turn inward. Mara rubs the dust from her cheek and leaves a second streak. “Look at the corners,” she whispers.

Bring the matching two-sided sheets, the broken road marks and Mara’s folding suggestion back together. Keep the recruited companion’s discovery of the discarded sheet when available. Alone, show the creases and crumpled paper and let the player judge what happened.

An **Instinct** or **Wit** observation after an attempt could point to a mismatch between marks. Keep the existing folding controls, hint rules, false route and answer. No check grants a solution. Preserve Tasmine’s hinge joke as a single exchange at the earlier gate.

## Review rule

First try these as dialogue choices with the same final state. The attribute ideas are optional future variants. Do not add checks simply to create action. Compare the before and after screen, words until a decision, repeated information, clicks needed to leave and what the player can explain afterward. Protect the sibling reunion, the first welcome in the square and “So are we.” A shorter word count is useful only when the player gains a better moment to participate.
