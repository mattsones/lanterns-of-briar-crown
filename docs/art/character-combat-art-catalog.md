# Character and combat artwork catalog

**Integrated and reviewed.** The owner approved Finesse v04 after comparing the silhouette and motion at game size. All six paintings are bound. The phone and desktop layouts keep each pair legible, including Resourcefulness.

## Level-up panel

The [preset definitions](../../src/data/character.ts) select an artwork key independently of the displayed name. The [art registry](../../src/data/growthArtwork.ts) retains the original filenames in the [manifest](asset-manifest.md). All five inspected files are 512 × 512 PNGs. Keep these versions intact while evaluating the set.

| Preset and attributes | Current painting and key | Fallback | Review decision proposed |
| --- | --- | --- | --- |
| Power · Might and Precision | [Hatchet cutting a briar](../../assets/icons/ui/level-up-power-v01.png) · power | ⚔️ | Keep. The visible cut communicates strength and placement. |
| Fortitude · Guard and Vitality | [Shield braced by roots](../../assets/icons/ui/level-up-resolve-v01.png) · resolve | 🛡️ | Reuse. Check that the roots read as support and the shield remains distinct from the wood. |
| Finesse · Agility and Instinct | [Feather swerving above an upright thorn](../../assets/icons/ui/level-up-finesse-v04.png) · finesse | 🪶 | Approved v04. The long arc and short thorn show the dodge. |
| Insight · Wit and Will | [Folded map with a glowing route](../../assets/icons/ui/level-up-cleverness-v01.png) · cleverness | 🧠 | Reuse. Check whether the star and continuous path remain recognizable when small. |
| Spirit · Heart and Charm | [Hands sheltering a road lantern](../../assets/icons/ui/level-up-heart-v01.png) · heart | 💛 | Reuse. Preserve the hands and warm light as the focal point. |
| Resourcefulness · Craft and Grit | [Hammer, tongs, awl, chisel and hardware](../../assets/icons/ui/level-up-craft-v02.png) · craft | 🛠️ | Reuse v02. Check the tool silhouettes beside Power and the fit of the longest label. |
| Customize · two different attributes | Text control and attribute values | Text | Keep paired with Presets. No separate emblem or twelve stat icons needed. |

## Why these six paintings work

The hatchet lands a precise cut, the rooted shield stands firm, and the feather slips past danger. The marked map rewards patient study, the lantern in two hands conveys warmth and the worn tools imply both ingenuity and persistence. The map and tools lose fine detail at phone scale, but their silhouettes remain distinct.

The original feather and twig looked unrelated. The second painting clarified motion but made the feather too small. The third shortened the trail until it almost disappeared. The approved fourth combines the larger feather and the upright thorn from the long arc. [Masters](../../assets/reference/source-art/assets/icons/ui/) retain all four. Only v04 ships. The emoji fallback remains available.

## Combat and related controls

Keep the [text-only combat decision](chapter-5-remaining-art.md) for Strike, Focus Step, Stonewall Bash, Leafstep Strike, Kindled Blow, Turning Tide, Guststep, Rootbound Slam, Glimmer Strike and equipment actions. Measured Cut v02 stays on file. Race portraits and inventory icons retain their existing roles. Attribute previews, roll breakdowns, attack properties, dodges and critical hits need clear labels and readable numbers. No additional paintings are required for those controls in this pass.

## Review and integration

1. After mechanics approval, capture the [level-up dialog](../../src/components/modals.tsx) with every preset, selected and unselected, at 390 × 844 and 1440 × 990. Check the 48 and 64 CSS pixel emblem wells with their actual padding. Compare perceived scale, negative space, contrast and light direction. Keep the labels and stat changes legible without the artwork.
2. Compare the Finesse candidate beside the existing five before presenting it. Inspect full resolution for stray pixels, false transparency, clipped edges and implausible feather geometry. Check light and dark backgrounds. Record any concrete issues before requesting creative review.
3. After art approval, register the accepted file under `finesse`, update the manifest and the coordinated emblem assertions in [rules tests](../../tests/rules.spec.ts). Keep all six emoji fallbacks. Confirm the displayed icon changes to the fallback on image failure and each accessible button name still identifies its preset.
4. Repeat the actual-size comparison with the production binding. Check Customize, switching back to presets and the confirmation preview on both layouts. Run the asset audit, build, rules and [growth tests](../../tests/growth.spec.ts). Record the accepted filename and integration state here.
