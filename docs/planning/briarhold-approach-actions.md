# Briarhold approach · proposed player actions

**Recommendation** — Give the player the climb out of the Relay, then a small choice about how to help Mara. Keep the existing silent climb into shelter. This creates two new moments to act without adding a roll or inventing a second entrance. The current [opening](../../src/story/chapter5Narrative.ts#L110) presents 396 words before a single action. In the [phone sample](../playtest-notes/chapters-1-5-review-pilot.md), that button ended 1,042 pixels below the visible area.

## Recommended sequence

### 1. Leave the Relay

Keep the first paragraph through Mara pressing a finger beside her brother’s name. End before she follows the hero outside. The player already knows the bearings and the deadline.

**Button** — Hood the lantern and follow the ridge bearings

> Mara slips out beside you. Wet ferns brush your shoulders as you climb. At a break in the trees you check the bearings again. The road lanterns are off to the east, just where you expected. Ahead, green light spills through a row of shutters and vanishes as a shadow crosses beneath them.
>
> A bell sounds below. Mara draws Lio’s blue knot tight around her wrist. “He told us to follow clever,” she whispers. “I am trying.”

### 2. Respond to Mara

Let the player choose who takes the lead. Both replies give Mara something real to do. Use only one reply, then append the shared discovery in the same panel.

**Choice A** — Ask Mara to watch the lights while you find cover

> “Watch those lights for me,” you whisper. You part the ferns and find a hollow behind a bank of roots. As you crouch beside her, Mara touches your sleeve. “There. Watch where the lamp goes.”

**Choice B** — Take the watch and let Mara find cover

> “I’ll watch the lights,” you whisper. “Find us somewhere to hide.” Mara takes two careful steps, then beckons you down behind a bank of roots. Through a gap in the firs you catch a lamp swinging below.

**Shared discovery**

> The lamp lights up a pair of gateposts and the men beside a wagon track, then disappears behind a stack of cargo. The path under your feet runs straight down to that track.
>
> Mara points uphill between two leaning firs. A timber roof sags behind a broken stone wall. Beside the empty doorway, someone has stacked old paving slabs. From up there you could watch the gate without showing so much as a boot.

### 3. Reach the overlook

**Existing button** — Climb silently to the abandoned shelter

Keep the current climb result, illustration and overlook scene. The choice of lookout changes the experience of reaching cover. Neither reply changes the patrol, alert status, elapsed time or the party’s resources.

## Other options

- **One extra action only.** Keep the journey through “I am trying.” Add **Part the ferns and look down the slope**. Show the gate and Mara’s discovery of the shelter. This is the smallest revision, though the first reading stretch stays long.
- **Optional follow-up at the overlook.** If the next reading stretch still feels long, try **Follow the sound beneath the window** after the clunk. Show “Water runs out between two pale stones. You follow the glint along the wall until it slips beneath the building.” Keep the existing channel and shutter observations available before choosing a route. Do not make finding the runoff depend on an optional click.

## Keeping the change safe

- Keep the [opening movement lock](../../src/game/chapter5Runtime.ts) until the existing `ch5-cross-ridge` action. Retain `node: "overlook"`, `view: "opening"` during the new beats. No map travel, probe, recovery, entry selection, alert, XP or time penalty occurs here. Keep ordinary movement and Inspect afterward.
- If implemented, persist an optional opening stage and lookout choice. Default legacy opening saves to the first beat. Resume mid-choice saves without repeating outcomes. Clear the extra state upon crossing. Keep the [current scene art](../../src/story/chapter5SceneArt.ts) tied to the overlook. Check the current map crop and labels for premature clues.
- Keep the guard count unspecified if it varies with the route. Describe only visible guards, light and cover. Preserve the overlook’s first clear look at the yard, workers, channel and shutters. Do not name hidden rooms, prisoners, signal functions or solutions. Keep speech whispered. Mara’s part works with any companion, including no active companion.
- Update [Chapter5Spike](../../src/components/Chapter5Spike.tsx) to focus the start of each new beat even though the view remains unchanged. Keep one panel per beat. Update browser helpers and the [route sampler](../../scripts/review/routes.mjs) to exercise both replies through the shelter and recovery. Check phone and desktop reachability, reload at each stage, locked movement before the climb and unchanged choices afterward.

The owner accepted the recommended sequence. The two actions are implemented with both lookout options, saved progress and the existing climb. The shorter variant and optional shelter action remain alternatives.
