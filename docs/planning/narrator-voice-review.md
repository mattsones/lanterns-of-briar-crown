# The narrator across Chapters 1–5 | Story modules

**The same storyteller is still here.** A captain forgets how to stand, two merchants disagree with jars, and a leather strap nearly gives Rowan away. The voice slips when it explains what an object means immediately after showing us the object. This happens as early as the cellar. The biggest late change is how long we spend listening to instructions between those observations.

## Scope and method

I used the [voice instrument](narrator-voice.md) and [writing rules](../story/writing-rules.md) against the current working tree, including the new lookout choice. This is a source review. I scanned the story modules, compared related passages and read selected sequences closely, separating narration from dialogue, letters and result messages. I did not perform a spoken recording, play every state or verify final screen order. The examples below are editorial findings, not a line-by-line signoff.

- **Narrative sources** include the chapter1 through chapter4 story files, chapter5Narrative, chapter5Hallway and chapter5Aftermath. The review includes alternate, optional, failed, repeat and companion passages. References point to source lines at review time.
- **Context** includes chapter5Beat for display suppression, chapter5Knowledge for earned facts, chapter5SceneArt for presentation, chapter5 and chapters2to5 for contracts and plans. Design notes, art descriptions and unused key lines do not count as a narrator speaking to the player.
- A second reviewer scanned candidate prose in App.tsx, components, game logic and data. Findings describe the source before the first revision pass. Suggested wording is illustrative.

## Outside the chapter modules

- **Keep** the [smug frog](../../src/App.tsx#L1069) and [paper that has forgotten how to stand up](../../src/data/battleRewards.ts#L112). One conveys a spent search, the other a defeated enemy. Both still sound like a storyteller.
- **Tune** the [return to the cellar](../../src/App.tsx#L2133). The hinges and sealed door can lead us back without announcing an incomplete investigation. At the [inn](../../src/components/modals.tsx#L780), let a companion react to the noise instead of grading the failed pitch.
- **Tune** the [forged order](../../src/App.tsx#L7767). Keep the lawful appeal distinct from the forgery, then let Mara make the connection. **Check in play** the [ledger](../../src/App.tsx#L7835) and [second reading](../../src/App.tsx#L7817). The scorched corner establishes a fire. No visible clue establishes the culprit's intent.

## First revision pass

Revised the two cellar discoveries, recruitment reactions, kennel, Westroot promises and runner outcomes, discarded map, bridge, forged order and both ledger readings. The relay now carries the smell of scorched oil into the [next chapter](../../src/story/chapter5Narrative.ts#L112). Preserve the pre-edit findings below as checks on the revised scenes. A browser assertion can verify what appeared. The read-aloud comparison remains an editorial step.

## Chapter 1 · Trust the cloth

- **Keep** the [satchel](../../src/story/chapter1.ts#L19) and [watchhouse](../../src/story/chapter1.ts#L79). The pear roll threat is Mara writing. The narrator notices that the lunch is still tied up. Later, Hollis “forgets, for half a breath, how captains stand.” That sentence lets a child recognize fear in an adult who has barely said a word. Protect the silence afterward.
- **Repair** the [post-Warden discovery](../../src/story/chapter1.ts#L50). The cloth is “tied around a lantern hook.” Two beats later the narrator offers “Maybe he dropped it while running.” Dropping it cannot explain the knot on its own. Keep the hook and let the open question be why Edden chose that spot. Check the [tableau](../../src/story/chapter1.ts#L73) still places it there before collection.
- **Tune** the [successful crown study](../../src/story/chapter1.ts#L68). “Authority without care, command without responsibility” changes the sound of the storyteller to a speech. Let success reveal more of the old marks underneath. Preserve the children tracing lines and the [fallback](../../src/story/chapter1.ts#L70) where grime still hides them. Save the larger conclusion for Enna.
- **Check in play** the discovery, optional study, tableau and report with and without a companion. Count how often someone interprets the crown before Enna draws it. Keep the first discovery and the response from a person it matters to.

## Chapter 2 · The kennel is the best test

- **Keep** the [vestibule](../../src/story/chapter2.ts#L101). “The vestibule tries very hard to look official” gives the narrator an opinion. The six polished handles justify it. Mara gets the last word. This is an excellent model for introducing a suspicious place without telling the player which handle to try.
- **Tune** the [optional kennel failure](../../src/story/chapter2.ts#L174). “The hound wants to trust” and “the den taught it to lunge” supply two private explanations. Give the player the physical sign of almost succeeding. Try “For a moment the chain goes slack. The collar burns red. The hound lunges.” Protect the corresponding success, “It simply stops shaking,” and the [curled-up hound on return](../../src/story/chapter2.ts#L164). The XP belongs to feedback.
- **Check in play** the [door attempts and opening](../../src/story/chapter2.ts#L491). Listen for when the roots point, when the mark warms, when the watcher intervenes and when Mara rereads the mark. These are alternate formatters. Do not cut an opening as repetitive without hearing both a prepared and an unprepared route. No confirmed repair here.

## Chapter 3 · Let the neighbors argue

- **Keep** the [market arrival and listening option](../../src/story/chapter3.ts#L148). One person wraps jars while another “pointedly unwraps them.” The adverb carries the joke. Listening then lets us hear both fears. On [return](../../src/story/chapter3.ts#L162), ordinary noise is the reward. The [checkpoint tray](../../src/story/chapter3.ts#L187) gives the same warmth to the optional search for Lio.
- **Tune** the [runner escape](../../src/story/chapter3.ts#L221). “Winning the fight does not bind his feet” risks sounding like a correction aimed at a player who just won. Start with the disarm, then the powder and the uncovered passage. Preserve what the player kept. The [capture](../../src/story/chapter3.ts#L220) already makes preparation visible through Quill's shutter.
- **Check in play** each [first promise](../../src/story/chapter3.ts#L131) followed by [shared success](../../src/story/chapter3.ts#L89). Water already sends a tally. Witness already has Quill read. Listen for a second apparent start. If it repeats, pick up from the action just taken and let the six people's answer arrive sooner. Keep the remaining promises and the limited scope of the hold clear. No confirmed repair here.

## Chapter 4 · Leave the puzzle open

- **Keep** [Mara's dusty cheek](../../src/story/chapter4.ts#L104) and the [Listening Mile](../../src/story/chapter4.ts#L149). We look under a table with her, then later follow a clay throat into darkness. Mara can explain what crews do with it. The narrator leaves us something to listen for.
- **Tune** the [discarded map](../../src/story/chapter4.ts#L110). A companion guesses what went wrong. Solo, the narrator states that someone “got the result wrong” before the player has unfolded anything. Try “Behind you, a map sheet lies crumpled against the wall. Two neat folds survive all those wrinkles.” Confirm the folds against the illustration before specifying their number. In the companion's line, trim “like they tossed it aside” to avoid an ambiguous singular pronoun and let the guess stand.
- **Check in play** [Rootwater Bridge](../../src/story/chapter4.ts#L144) directly into the hood. The narrator says “Lio's captors chose this road,” then Mara says “If they brought Lio this way.” Check what the chosen map route and earlier clues actually establish about Lio's presence. If tracks establish only a party heading west, end on the tracks. No confirmed repair here.

## Chapter 5 · Keep the danger quiet

- **Keep** [both lookout roles](../../src/story/chapter5Narrative.ts#L115). A sleeve touch or beckoning hand tells us who did the looking and who found cover. Keep [Rowan's strap](../../src/story/chapter5Hallway.ts#L10) giving “a tiny complaint.” The humor raises the risk. The [grate outcomes](../../src/story/chapter5Narrative.ts#L420) show precisely how a foot slipping changes the available path. No one scolds the player.
- **Tune** the [used shelter](../../src/story/chapter5Narrative.ts#L130). “You have used its one recovery pause” is the rules interface speaking. Keep the fresh bandages and Mara checking the paths. Show the one-use limit with the first-aid control or feedback. The [display logic](../../src/story/chapter5Beat.ts#L20) can substitute an outcome for the scene, so check a later revisit.
- **Keep** [the release](../../src/story/chapter5Narrative.ts#L385) uninterrupted. “Still you” and “Still me” belong to Mara and Lio. The narrator's contribution is the laugh before the iron settles and the player's step clear to give them room. On the [bridge](../../src/story/chapter5Aftermath.ts#L72), Lio ties the knot back on Mara's wrist. At [the closing table](../../src/story/chapter5Aftermath.ts#L74) it peeks from her cuff. Protect that sequence and the last glimpse of people carrying food.
- **Check in play** the [return conversations](../../src/story/chapter5Aftermath.ts#L40) solo, with Tilda and with an unavailable companion. Tilda's “remarkably inconvenient trail” is a welcome joke, but it belongs to her. If the solo journey feels colder, give the narrator one everyday observation at the square where everyone benefits. Leave the cell and the closing exchange alone. No confirmed repair here.

## Order of work

1. Resolve the cloth and confirm the bridge knowledge boundary. Both affect how the player learns to trust evidence.
2. Try the kennel, runner and shelter edits side by side. Listen for the same kindness after failure as after success. Keep the useful tactical information visible.
3. Read the crown study, promises and discarded map aloud with their following beats. Cut a repeated interpretation only when the player can still explain what changed and what to do next.
4. Compare the solo journey with the companion journey before adding more humor. Protect the serious moments that already sound like this storyteller.
