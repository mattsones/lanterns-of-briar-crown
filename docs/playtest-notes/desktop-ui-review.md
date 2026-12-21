# Desktop UI review · Chapters 1–5

The biggest opportunity is to keep decisions in view. Combat, chapter endings and the late inventory all hide useful controls below the first screen while other parts of the window have room. Keep the painted scenes, portrait treatment, typography, movement graph and current story order.

[Open the local screenshot gallery](../../review-output/desktop/index.html) after running the captures below. Choose a screen and switch between 1280 × 720, 1440 × 900 and 1920 × 1080. Click for native size. Measurements are CSS pixels at browser zoom 100% in Chromium. The journey uses the same party and route at all three sizes. Focused checkpoints cover alternate states, including defeat, crafting and matching items in the pack. Captures show the visible viewport at that point in play. Background page height alone does not measure the active dialog.

## Changes verified during the review

- At 720p and 900p both permanent level-five paths were below the visible area. The [pending choice](../../review-output/desktop/specialization-1280.jpg) now appears before the regular companion details. At 1280 × 720 both choices and the confirmation button fit without scrolling. The checkpoint test verifies that a confirmed choice survives reload.
- The victory panel obscures the timed loot banner. For fights that award smithing materials, the [victory copy](../../review-output/desktop/loot-1280.jpg) now names each material and quantity. The remaining banner still dims behind the overlay. A future pass could bring ordinary loot into this summary too.
- The [clasp lesson](../../review-output/desktop/lesson-1280.jpg) uses a brief portrait notice. If the menu opens immediately, the notice can overlap its title until it fades. Keep the permanent lesson record in Training and consider moving the notice when the drawer opens.

## First pass

The live battle screen keeps the log on the right at desktop sizes. Change orders directly under the companion’s HP. The choice persists, costs no turn and leaves battle training flags intact. On narrow screens the log stacks below the party. The [dialogue study](../planning/dialogue-preview.html) compares paged and continuous reading at the end of Chapters 2 and 3. Its last choice cycles between samples without saving. The shop banners reuse the Lower Gate painting and local maps. Optional future art includes bespoke interiors for Orin and the Bramblecross smith.

The [interactive combat study](../planning/combat-preview.html) keeps the party and all action buttons in view. Use the top-right selector to compare one enemy, four enemies and an anticipated move. Only the log scrolls on desktop. The examples use scripted damage and temporary state, independent of player saves. The third view illustrates the [one-Guard trial](equipment-combat-matrix.md). Run `node scripts/review/combat-preview.mjs` to capture the three layouts at four desktop resolutions and exercise the controls.

| Priority | Evidence | Change to try | Acceptance check |
| --- | --- | --- | --- |
| 1. Combat actions | [720p](../../review-output/desktop/combat-1280.jpg) · [900p](../../review-output/desktop/combat-1440.jpg) · [1080p](../../review-output/desktop/combat-1920.jpg). In the boar battle the portrait takes the left half of the enemy row. The right half is empty. At 720p and 900p attacks are out of view. At 1080p only the top of the actions is visible. The inner panel has 534, 366 and 248 px of extra height respectively. | Use the space beside a single foe for intent, hero, companion and combat log. Give several enemies a more compact target row. Keep moves and Items visible at the bottom and let only the log scroll. | At every size a player can read the selected target, forecast the attack and choose a move without scrolling. Repeat with four opponents, a companion, an item picker, long skill names and Claim Victory. |
| 2. Chapter transitions | [Westroot gate](../../review-output/desktop/04-westroot-1280.jpg) · [Westward record](../../review-output/desktop/05-westward-record-1440.jpg). The gate scene needs 805, 652 and 499 px of internal scrolling. Even at 1080p the final choice sits below the initial view. The small Read hint is easy to miss. | Keep the full illustration accessible. At desktop width try the painting beside a narrower scrollable reading column, with a clear continuation cue and the existing choices at the end. | Readers can see that more text follows. Wheel, Page Down, Tab and Shift+Tab stay within the open scene. Never cover the last lines with a pinned button. |
| 3. Late inventory | [Full pack](../../review-output/desktop/full-pack-1920.jpg) · [Equipment](../../review-output/desktop/Equipment-1280.jpg). The drawer scrolls another 2,444, 2,264 and 2,084 px. At 1920 the drawer occupies about two fifths of the window. Small quantities and long descriptions compete with equip and use buttons. | Widen larger drawers, add category shortcuts and show the selected item’s description once beside the list. Keep food and healing within easy reach. Show equipped or packed status and fitted names for duplicate gear. | Reach a restorative or material from the top in one category choice. After using it, retain selection, scroll and keyboard focus. |
| 4. Character creation | [720p](../../review-output/desktop/creation-1280.jpg) · [900p](../../review-output/desktop/creation-1440.jpg). The page exceeds the viewport by 320 and 140 px. The human heritage choices and derived stats extend below the fold. At 1080p it fits. | Put the selected race and key changes near the portrait. Keep Begin Chapter 1 near the current selection while scrolling. | All eight races remain visible and a keyboard user can review heritage and stats before beginning. |

## Chapter walk-through

- **Hearthhollow and Lantern Road.** The [title](../../review-output/desktop/title-1440.jpg) has a clear focal point and music and effects are independently labelled. Keep the [opening dialogue](../../review-output/desktop/onboarding-1280.jpg) compact. The [map](../../review-output/desktop/01-hearthhollow-1280.jpg) and sidebar work well once scrolled into view. At 720p put audio and saves in a compact toolbar that stays reachable while walking.
- **Westroot Trail.** The [trail entrance](../../review-output/desktop/trail-1280.jpg) and [Crown Door Den](../../review-output/desktop/03-crown-den-1440.jpg) show how fog and large unvisited areas can draw attention away from the entrance. Keep the fog. Bring the current objective and movement controls closer to the revealed region. Retain the keyboard arrows and mouse controls.
- **Westroot.** On the [hub](../../review-output/desktop/westroot-1280.jpg) the lower stats and menu fall below the initial viewport. At short desktop heights compress the header and group the 12 attributes without hiding HP, the active companion or the objective.
- **Underway.** The [Folded Map](../../review-output/desktop/fold-1920.jpg) makes good use of wide screens. At 720p the panel is about 35 px taller than its scroll region. Reduce vertical padding first. Retain drag target sizes, full paper edges, and the accepted folding interaction.
- **Briarhold and homecoming.** The [approach](../../review-output/desktop/06-rescue-1440.jpg) shows the map and the start of the next illustration. [Ledger room](../../review-output/desktop/briarhold-1440.jpg) and [ending](../../review-output/desktop/07-homecoming-1280.jpg) illustrate the change to a long page. Retain the large map and offer a clear jump between the current scene and map. Keep the active choice near the reading position after each action. Shorten lines of prose under floated illustrations.

## Other screens

- **Growth and companions.** The [six cards](../../review-output/desktop/growth-1280.jpg) and confirmation fit at 720p. Keep that grid and the small lesson notice. In the [empty companion view](../../review-output/desktop/Companion-1280.jpg), explain where to recruit. Give the [active companion](../../review-output/desktop/ally-1920.jpg) a compact, visible training summary with any pending choice next to the level.
- **Shops and crafting.** The [shop](../../review-output/desktop/shop-1280.jpg) needs 716 px of scrolling at 720p. Keep the price, wallet and close action visible when looking down a long list. The [smithy](../../review-output/desktop/smithy-1440.jpg), [picker](../../review-output/desktop/picker-1440.jpg) and [pack view](../../review-output/desktop/pack-1440.jpg) make the equipped distinction clear. Preserve the large clickable portrait, Escape dismissal and focus return. Match the [potion shed](../../review-output/desktop/crafting-1280.jpg) and [recipe list](../../review-output/desktop/Recipes-1280.jpg) ingredient order and reduce repeated explanatory text.
- **Saves, journal and overlays.** The [save list](../../review-output/desktop/save-player-1280.jpg) needs another 1,314 px of scrolling at 720p. Try two columns of compact slots, with disk actions separated above them. Keep [quest filtering](../../review-output/desktop/Quests-1440.jpg), the labelled [empty pouch](../../review-output/desktop/Battle-Pouch-1280.jpg), and the short [defeat message](../../review-output/desktop/defeat-1280.jpg). Check layered dialogs for accidental background interaction. During capture a duplicate Character button behind the menu matched an unscoped button query. This warrants explicit keyboard checks before calling it a player-facing defect.

## Repeat the review

Run in PowerShell from the repository. The screenshots and measurements stay in the ignored review-output folder. Tests use isolated browser contexts.

```powershell
$env:DESKTOP_REVIEW = '1'
npm.cmd run playtest:journey
npx.cmd playwright test tests/smoke.spec.ts tests/chapter1.spec.ts tests/chapter2.spec.ts tests/chapter4.spec.ts tests/growth.spec.ts -g "defeat in the Root|starts a new adventure|smithy portrait|skulk victory awards|court rest teaches" --workers=2
Remove-Item Env:DESKTOP_REVIEW
node scripts/review/desktop.mjs
```

This is a review. No general layout redesign is bundled into the equipment, companion and encounter work.

### Approved reading direction

Use Next for long illustrated passages, with Back available to reread a page. Break at natural paragraph boundaries. Keep decisions on the final page and show short exchanges in one view. Paging must never trigger a story effect, spend resources or advance a save. The live reader applies to stacked illustrated scenes with at least 600 characters and multiple paragraphs or authored breaks. The Chapter 2 and 3 endings have authored breaks. Arrow keys turn pages and Escape closes enlarged artwork.

### Live inventory and skill checks

The Inventory tab uses a larger workspace with one selected item. Project bonuses with the proposed item equipped and explain the skill alongside the dice formula. In Inventory only, show the underlying attribute calculation, round the division down and show the next damage breakpoint. Show fittings by copy, keep search and quantities visible and allow direct field healing and battle pouch replacement. The compact list uses one column on phones.

Dice toggles noncombat checks from the title or play screen. Start with instant results. With animation enabled, the existing action resolves the roll and presents the same two faces as two hand-carved wooden dice. The total includes any named aid. Skip, reduced motion and automatic dismissal leave the result untouched. No combat roll uses this presentation.

### Earlier standalone studies

Open [Inventory](../planning/inventory-preview.html) directly to compare fitted copies, equip gear, use healing and reassign the battle pouch on a sample pack. The [Cargo Siding example](../planning/dice-preview.html) compares optional visible and instant 2d6 checks. The existing story action triggers one roll. The animation displays that result, and skipping reveals it immediately. Keep combat separate. Both studies run in memory without loading or saving progress.

### Live character creation

The fourth priority is live under New Adventure. The creator uses the starting player and combat calculations. Check the creator test in tests/smoke.spec.ts for all 22 portrait variants, four desktop sizes and a scrolling phone layout. Compare Human at 30 HP with Mossback at 32 HP. Vitality raises maximum HP by two per point, including gear. Equipping an item does not heal the hero.

### Character creation study

Open the [interactive character creator](../planning/creation-preview.html) directly from disk. The eight portraits stay in place while the player compares starting HP, attributes and signature moves. Human heritage affects appearance. For other races the same space illustrates a use for an attribute outside combat. The chapter button opens an excerpt only. The study uses a snapshot of the starting data and never touches a save. Checked all 22 portrait variants at 1280×720, 1366×768, 1440×900, 1920×1080 and 390×844. The phone layout scrolls.

### Shops and crafting

Open [Smith Orin’s Shop](../planning/shops-preview.html#shop) or the [Potion Shed](../planning/shops-preview.html#craft) from disk. Close switches locations or resets the sample pack. The examples share an in-memory inventory and never read or update saves. The painted headers use each building’s location on the Hearthhollow map.

Keep the selection, wallet, price and action visible while the stock list scrolls. Compare a replacement with the equipped item, including the skill it replaces. Try buying the discounted blade, then selling it. In the shed, compare supplies, quantities already made, odds and the result of a miss before brewing. Retain the existing enhancement bench at smithies that teach fittings. The approved layouts are live across merchants, the Potion Shed, Road Camp and Hesta’s camp. At Craft 3, the Tonic, Trail Snack and Healing Fizzpop show 97%, 92% and 83% respectively. The standalone studies use sample inventories.

### Companion and saved adventure studies

Open the [companion](../planning/companion-saves-preview.html#companion), [load](../planning/companion-saves-preview.html#saves) or [save](../planning/companion-saves-preview.html#save) examples. These standalone studies only change sample data in memory. The example companion and level selectors let reviewers inspect the empty party, all three travelers and permanent path confirmation. Keep actual recruitment at the inn and retain the level-three rest requirement for the lesson.

Orders are selected directly from the ability cards. The training column shows upcoming techniques, learned clasp details and a level-five confirmation. All ten save slots remain in numerical order across both modes. Checkpoint and file actions sit above the grid. Editing names and comparing a new save with the existing one happen after selecting a slot. The disk buttons explain the proposed flow without reading or writing any files.

### Live companion and saves

Both screens are implemented. The live training view shows three levels at a time. It starts at the current level where possible and keeps levels 3–5 together near the cap. The level-five trail painting opens the paths and, after confirmation, the chosen benefit. The clasp lesson stays available after a shared rest. The brief lesson notice stays clear of the open menu. The [next five levels](../planning/companion-levels-6-10.md) are a design proposal.

Check saved adventures from both the title and a running game. The title offers loading only. Test cancellation, overwriting, loading from a slot and opening a file, using an isolated browser profile. At 1280 × 720 the last of ten slots is fully visible.

### Map and interface follow-up

1. Chapter 5 provides Scene and Map jumps. The reader keeps its place while the player checks the map and shows choices on the final page. Travel keeps the interactive map.
2. The Folded Map fits a 1280 × 720 desktop by tightening the header and margins. The sheet still spans 804 CSS pixels. Check the edges, corners and fold gestures at this size.
3. Victory panels retain the awarded XP and drops. A downed companion receives no XP. Chapter 5 shows the rewards with Claim Victory.
4. Westroot Trail and Crown Door Den briefly highlight the hero and legal first steps. Respect reduced motion, hidden destinations and the marker setting.
5. Keyboard focus stays in the active overlay and returns to its opener. Check nested dialogs, especially Save & Load inside the Adventure Menu.

The [field examples](../planning/field-preview.html) and [future training study](../planning/training-preview.html) are standalone mockups. They do not change saves.

### Verification after the companion and map pass

Build and asset audit passed. Across the full suite and focused reruns, 165 rules and 262 browser cases passed (62, 47, 17, 28 and 100 by chapter, plus 8 smoke and audio). The continuous journey passed separately. The first runs exposed outdated equipment HP assertions and scripts checking actions before finishing paged scenes. The Chapter 3 return to Rootmarket now gives the optional baker clue directly. The full Chapter 5 route and a legacy checkpoint both passed after the reader changes.

The [companion roll example](../planning/companion-roll.html) uses the live dice component. From the [training study](../planning/training-preview.html), select a companion, choose Compare dice, then Try a roll. Verified all three companions, preserving the selected target and attribute score, skip and replay, reduced motion, and a 320-pixel viewport. The resolver tests cover all 144 die combinations. The playable campaign still caps companions at level 5.

### Family edition

The owner accepted the hand-painted d4, closed the improvement pass and locked Chapter 5. The additional desktop combat, two story reader, smithy layout and Chapter 2 party relay checks passed, with a focused rerun checking that switching orders preserves the current round. The offline ZIP passed New Adventure through the Chapter 5 homecoming after extraction. The Windows installer placed the shortcut on the desktop. An isolated Edge session with networking off loaded the shortcut target, played Hearthhollow music, restored a named slot after reload and exported a save to disk. All 266 installed files matched the packaged content. The installer is unsigned. A second physical Windows machine remains untested.
