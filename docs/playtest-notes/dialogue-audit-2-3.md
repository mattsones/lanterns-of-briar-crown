# Westroot dialogue and knowledge review

Reviewed the Chapter 2 and 3 conversation branches in `src/App.tsx`, the chapter copy, the story scripts and the Chapter 3 knowledge contract. The review separates actions that change play from questions that reveal different evidence and replies that give a speaker a distinct reaction. Shared destinations can be appropriate when the player hears a different answer first.

## Chapter 2

| Conversation | Finding and treatment |
| --- | --- |
| Watchhouse, Edden, Mara and Ada | Keep the drawing, hook-tail explanation and optional lens lesson separate. The drawing and Mara are required before departure. Ada’s warning still allows the player to leave without the lens. |
| Bramblecross gate | The four job buttons duplicated the later assignment. Both departures now share a short exchange, one way forward and one way to stay. A separate departure flag keeps the journal current. Existing saves with a job still count as departed. |
| Westroot Cut, shelter, notice and Three-Sign Hollow | Reading, removing a false notice, finding the shelter mark and resting give distinct information or resources. Keep the shelter mark separate from the scratch at the door. |
| Three-Door Threshold | Assign Mara once. She can uncover the hook for 5 XP, align the drawing for 4 XP, guide cleaning the lantern for 4 XP, or check the pack for one 6 HP Trail Snack. Completed clue tasks disappear. Opening the list does not spend the choice. A saved departure job from an older game does not prevent choosing here. |
| Crown, Lantern and blank doors | Keep the optional character readings alongside the physical actions. Mara knows her brother’s habits. Edden’s drawing supplies geometry. Matching marks still requires the shelter and the door. A correct reading does not bypass the den or the Roadwatcher. |
| Crown Door Den and Roadwatcher | Wax, slats, ledger, kennel and map supply different evidence or danger. The kennel now identifies the Heart check before the player commits. Mara remains outside combat regardless of assignment. |

## Chapter 3

| Conversation | Finding and treatment |
| --- | --- |
| First Gate and Hold Bell | Keep replies that elicit distinct reactions. The party knows Lio went past the gate from his earlier shorthand. The identity of the courier in the later transfer account remains an open question. |
| Quill, Lume and Rootmarket | Keep separate questions about the shipment, hospitality and the promise. Lume’s answer about Lio now names the Rootbread Promise before the player can quote that name back to her. She refers to the transferred courier without naming him. |
| Transfer Checkpoint | Ask how the knot got there. Both orders of questioning keep the identity out of the prompt, the child’s answers and the image description. Mara recognizes the knot only after both questions. A save with both questions answered can now return to the reveal and restock the tray. |
| Mossgarden, Split Hall and Witness Stones | Keep the historical and practical questions, the debate and the player’s renewal actions. The emergency hearing and later compact address different decisions. The choice of contact and the follow-up about the gate or seal give specific replies. |
| Cargo Siding | Keep the lens, manual inspection, ledger and crate alternatives. The mandatory evidence identifies the traveler independently of the optional cup. Mara recognizes the pouch, and Quill reads the tag tied to it. Knowledge of the procedure is grounds for suspicion, not proof against a particular resident. |
| Westward Record | The closing scene previously cited the cup even on a route that skipped Lume. A completed cup investigation now earns that callback. Otherwise Mara brings out the confiscated pouch. Both branches identify the Lower Gate while leaving the exact route for the Underway. |

## Regression coverage

- `tests/chapter2.spec.ts` exercises departure with and without the lens, then checks all four tasks against a named save. The threshold fixture carries an old gate assignment.
- `tests/chapter3.spec.ts` covers both question orders, returning after both questions, the checkpoint before meeting Lume, and the ending with and without the optional investigation.
- `tests/journey.spec.ts` and `tests/helpers/journey3.ts` use the new departure and knot prompts.
