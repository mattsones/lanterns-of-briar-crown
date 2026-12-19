# Narrator voice review

**The storyteller likes these people, notices what a child might notice and trusts the listener to work things out.** The storyteller can be amused, frightened or quiet alongside the player. Keep that relationship steady as the danger changes. Apply the [writing rules](../story/writing-rules.md) throughout.

## Calibrate before reviewing

Read these three passages in order. Name the thing the narrator noticed and what the listener can infer.

| Moment | What to listen for | What would weaken it |
| --- | --- | --- |
| [Hearthhollow pond](../../src/App.tsx#L1070) | “exactly one interesting thing” treats mystery as a unit of depth. The bubble gives us somewhere to look. | Announcing an available search check or explaining the joke. |
| [Rootmarket on return](../../src/story/chapter3.ts#L162) | A disagreement about turnips sounds ordinary again. Its meaning changes because we remember the danger. | A paragraph interpreting the political situation after the image lands. |
| [Rowan at the reunion](../../src/story/chapter5Aftermath.ts#L40) | He watches the passage so Mara can look away. We recognize the same affection without a joke. | Telling us what friendship means or asking for a click between the gesture and her response. |

## Use on a sequence

Read the entry, action and result together, then the next beat. Try a different companion or solo path where available. Repeat after failure and on return. Mark which words belong to the narrator, a speaker, a document or the interface. Read the narrator alone and then the whole exchange aloud. A funny companion can mask a long stretch of impersonal narration.

| Question | Evidence to collect |
| --- | --- |
| Where am I and what can I know? | Point to the sight, sound or earlier discovery that earns each conclusion. Check the shortest route to the scene. Keep guesses tentative. |
| Whose eyes are we using? | Check the handoff from the named hero to “you.” Flag a sudden outside camera, an unexplained change of address or a feeling assigned to the hero that contradicts a choice. |
| What would I tell a friend about this place? | Find one particular object, habit or small inconvenience. If the paragraph could describe any dungeon, try a detail that also helps the player. |
| Does the mood fit? | In safety look for fondness and ordinary absurdity. In danger get bodies, obstacles and stakes clear. In relief give a gesture time to land. No quota for jokes. |
| How does it sound in sequence? | Listen for repeated openings, clipped lists, several job titles in one breath, an explanation after dialogue already made the point, or a repeated final moral. Keep repetition that changes meaning. |
| What is mine to do or infer? | Underline the next meaningful verb. Check that prose leaves room to act and the result acknowledges the action. Keep rules and rewards legible in feedback. Avoid explaining the optimal move in advance. |

## Record a decision

For each finding record chapter, source, route condition, short excerpt, relevant question, what the player experiences and the smallest suggested edit. Use **keep** for an anchor to protect, **tune** for a preference, **repair** for a demonstrated contradiction in knowledge, physical facts or player action, and **check in play** where order or visibility is uncertain. Record coverage gaps. Do not average judgments into a score. Compare equivalent moments across chapters before calling a tonal shift drift.

Example **repair**, [discarded map, solo](../../src/story/chapter4.ts#L109). The narrator knows the previous solver got the answer wrong. The hero sees only a crumpled sheet. Try “Behind you, a ball of paper rests against the wall. A bit of road peeks out of a fold.” Check the companion version separately. A companion can make a guess.

Run `npm.cmd run review:voice` to build a linked reading list in `review-output/voice.md`. Use source order to locate variants, then establish actual order from the game. Inspect interpolated text and alternate branches at the link. The inventory includes dialogue and interface text for context. It cannot verify timing, identify every speaker or judge humor. Record which routes were actually played separately from a source review.
