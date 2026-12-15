import { isCompanionConscious } from "../game/companions";
import { getChapter5AftermathParagraphs } from "./chapter5Aftermath";
import { getChapter5HallwayParagraphs } from "./chapter5Hallway";
import { hasChapter5Visited } from "./chapter5Knowledge";
import { checkSummary } from "../game/dice";
import { getBriarholdInnerPostGuards, type BriarholdState } from "../game/chapter5";
import type { Chapter5BattleKind, Chapter5Node, Chapter5SaveState } from "../game/chapter5Runtime";
import type { Companion, SkillCheckResult } from "../game/types";
import type { LanternSignal } from "./chapter5";

type CompanionBeat = "approach" | "entry" | "workshop" | "ledger" | "light" | "light-exposed" | "grille" | "crown" | "secure" | "reunion";

export function chapter5CompanionBeat(companion: Companion | undefined, beat: CompanionBeat): string {
  if (!isCompanionConscious(companion)) return beat === "secure"
    ? "You brace one boot against a stone and take the cart's weight on your shoulder. Mara keeps Lio's free hand clear of the wheel. You have one hand left for the brake."
    : "";
  const lines = {
    rowan: {
      approach: "Rowan kneels far enough behind the broken wall that his shield catches no light. He watches the receiving guards change places, then touches the edge of your sleeve and leans close to whisper. “The drainage stones lie in shadow all the way to the wall. Whatever way we go, Mara stays between us.”",
      entry: "Rowan eases his shield past the landing rail, wrapping its rim in his cloak before it can scrape the stone. His eyes move between the doorways as he bends close to your ear. “Keep the wall at your shoulder,” he whispers. “If someone comes around a corner, let me meet him first.”",
      workshop: "Rowan settles against the wall behind the cooling rack, holding his shield clear of its loose trays. When the woman's next correction sends the laborer hurrying back to the press, he leans close enough to whisper. “He looks at her before every move. We need to get his attention while she is looking down.”",
      ledger: "Rowan settles behind the crates with his shield turned edgewise so it cannot reflect the desk lamp. He watches the officer lean over the woman's shoulder and follows the short chain from her wrist to the desk. “We get him away from her first,” he murmurs. “Stay under this cover until he turns.”",
      light: "Rowan holds the loose cover against his shield while you settle the lamp's shutter against its stop. Warm light reaches the lip of the shaft, picking out old brass fittings in the stone. “Leave it open,” he murmurs. “We could use a clear view of where we are putting our feet.”",
      "light-exposed": "Rowan turns his shield toward the stair, fitting its rim against the lamp housing beside Mara. “Stay behind this,” he whispers. He plants his boots against the foot of the rack while the voices below grow louder.",
      grille: "Rowan notices Mara leaning toward the opening and steadies her with a hand at her shoulder. He keeps his voice low enough that it barely reaches you. “He sees us. Give him a moment to choose his next move.”",
      crown: "Rowan moves to your left, turning his shield toward the sentry's knotted arms. “Stay there, Mara,” he whispers, keeping his eyes on the table. He sets his boots at the edge of the alcove, ready to cover your first step into the room.",
      secure: "Rowan drives the rim of his shield against the wheel. Iron scrapes over stone. He drops to one knee and holds. “The brake! Pull it!”",
      reunion: "Rowan retrieves his shield without taking his eyes off Bracken's escape passage. When Mara looks up, he gives her a small nod. “Your brother is here. Take a breath. I will watch the door.”",
    },
    tilda: {
      approach: "Tilda counts the receiving guards' turns on her fingers, stopping whenever a wagon blocks the view. “They look at the bundles, then the tally, then each other,” she whispers. “Very thorough. We should aim to be none of those things.” She slips her bright buckle beneath her coat before moving closer to the ridge.",
      entry: "Tilda draws her bright buckle beneath her coat and peers around the pier. “Whoever laid out this place liked corners,” she whispers close to your ear. “Let us make use of them.” She draws back as a shadow crosses the nearest doorway, keeping her shoulder against the sheltered side of the stone.",
      workshop: "Tilda draws her coat away from a projecting tray and peers through the cooling rack. The woman sends another plate back beneath the press without lifting her eyes. “She has time to be particular about wax,” Tilda murmurs. “I wonder how particular she will be when her helper stops helping.”",
      ledger: "Tilda lowers herself behind the storage crates, drawing her sleeve clear of a loose nail. She watches the officer tap his ruler beside the woman's chained hand. “He seems very concerned about the count,” she whispers. Her eyes shift toward the hanging receiving tally. “Let us give him one somewhere else.”",
      light: "Tilda gathers the broken briar stems in the cloth and sets the bundle beneath the rack. She looks from the freed hinge to the light falling down the shaft. “Much better,” she whispers. “I prefer to see the things I am about to trip over.”",
      "light-exposed": "Tilda draws Mara behind the stone cheek and keeps her eyes on the guard below. “Keep the wall between us and him,” she whispers.",
      grille: "Tilda watches Lio alter a mark beneath the guard's elbow and draws a quiet breath through her nose. “Wrong shorthand, in exactly the useful place,” she whispers. She touches Mara's wrist before Mara can lift the blue knot too high. “He is still making trouble. Let him know we noticed.”",
      crown: "Tilda edges alongside you, easing her weapon free beneath the alcove's shadow. “A very grand place to lose an argument,” she murmurs. Her eyes stay on Bracken's hand as he slides it along the table's edge.",
      secure: "Tilda snatches a fallen timber and shoves it beneath the wheel. She stamps her boot against it as the wood starts to slide. “I've got it! Get the brake!”",
      reunion: "Tilda starts to say something when the restraint opens, then sees Mara's face and lets the words go. She collects the loose iron before it can trip either sibling and sets it well aside. Only then does she glance toward the empty passage. “One escaped captain. One rescued brother. I know which count matters.”",
    },
    moss: {
      approach: "Moss parts the fern stems with the back of his hand, exposing a shallow stream beneath the ridge. Wax crumbs and short lengths of thorn cord have caught against its stones. “Something up there drains this way,” he whispers, pointing toward the low window. “Water has to leave the wall somewhere. Follow it downhill and we can look for the opening.”",
      entry: "Moss rests two fingers on the root-bound landing post while you listen for footsteps. A thin mechanical tremor passes through the wood. “There is a pull in this timber after each clack below,” he whispers. He follows the movement with his fingertips to the point where the wood enters the masonry. “Something runs through this wall.”",
      workshop: "Moss steadies the nearest cooling tray with two fingers before it can rattle against the rack. He listens through another clack of the press, then inclines his head toward the laborer's end of the room. “That covers a few quiet words. Wait until he reaches for another tray.”",
      ledger: "Moss keeps a hand beneath the loose lid of the nearest crate so it cannot rock while you crouch beside it. He follows the short chain from the woman's wrist to the desk. “She cannot leave that seat,” he whispers. “If we draw him toward the receiving tally, we will have room to get between them.”",
      light: "Moss rubs a flake of rust from the shutter's old stop, where years of use have polished a shallow notch. “It used to rest open here,” he whispers. He follows the reflector's angle toward the shaft. “A guide lamp. Built to send its light down there. Those stems had wedged it nearly shut.”",
      "light-exposed": "Moss braces the nearest shutter frame against its stone footing so it will hold Mara's weight as she crouches behind it. “Keep close to the iron,” he whispers, following the guard's movement through the opening.",
      grille: "Moss watches Lio cover the changed mark with his hand. “He is giving them the wrong directions,” he whispers. “Even with that cuff on him.”",
      crown: "Moss steps beside you and watches the Sentry turn on its bound root joints. “Watch those braces,” he murmurs. One tightens as the creature settles its weight, and he shifts his own stance to follow the movement.",
      secure: "Moss grabs the back of the cart with both hands. His boots skid. He catches a heel against a paving stone and hauls backward. “Now! While I'm holding it!”",
      reunion: "Moss lifts a broken length of thorn cord away from Mara's feet and makes room beside the carriage. He waits until Lio can stand without gripping the rail before offering his arm. “There is room for both of you on the road home,” he says.",
    },
  };
  return lines[companion.id]?.[beat] || "";
}

function awarenessParagraph(state: Chapter5SaveState): string {
  if (state.brackenDefeated) return state.clerkFreed && state.porterFreed && state.wardenFreed
    ? "The commands from the inner room have stopped. From the sheltered court comes the low sound of the rescued party talking, interrupted by the scrape of a cup against the cistern's stone rim. You cross the quiet floor to finish gathering what must travel home with them."
    : "The commands from the inner room have stopped. Somewhere in the service passages a door bangs, followed by retreating footsteps. You keep Mara close as you cross the exposed floor; other prisoners remain behind these walls.";
  if (state.briarhold.alert === "alerted") return "The station has abandoned its ordinary work. Shouted orders carry along the passages, workers pull their doors shut, and the guards answer one another by name before crossing a doorway. A voice behind the inner door demands a count of everyone on duty. You keep the pier between you and the nearest opening while the guards call back their answers.";
  if (state.briarhold.alert === "suspicious") return "A guard pauses longer at each junction now, listening before he moves on. Conversation from the receiving yard has thinned, and twice you hear someone ask who went up the narrow stairs. You wait behind the pier until his lamp passes, then move while its light faces down the next passage.";
  return "Boots pass on the other side of the service wall, accompanied by an argument about a missing supply tally. You hold still until the voices move away, then cross beneath the shadow of the landing rail. From the receiving yard, the count resumes over the creak of wagon wheels.";
}

function hubSurvey(s: Chapter5SaveState): string {
  const cover = s.briarhold.lanternsRestored
    ? "Warm amber light pours from the wall slots across the junction, showing the joins between the paving stones and the loose boards beside the stair. You guide Mara along the sheltered side of the pier, keeping its solid footing between you and the open passage."
    : s.hubPassages > 1
    ? "You reach the sheltered side of the central pier, keeping the tally rack between you and the receiving hatch. The upper partition, lower doorway, and inner post open onto separate patches of lamplight."
    : "The service landing opens onto a narrow hub built around a square stone pier. The pier and a rack of empty tally boards shelter a strip of darkness along the wall. You ease into it with Mara close behind, then look through the gaps between the boards.";
  const upper = s.ledgerResolved
    ? "Above you, the records lamp shines through the partly closed partition."
    : hasChapter5Visited(s, "ledger")
      ? "Between the clacks from below, you hear the clerk's pen scratching in the records room."
      : "Above you, a pen scratches beyond a half-open partition. Through its gap you can make out the edge of a bench and loose sheets of paper; it looks like an office of some kind.";
  const lower = s.workshopResolved
    ? "The workshop is quiet now, leaving the footsteps in the service passages easier to hear."
    : hasChapter5Visited(s, "workshop")
      ? "Below, the workshop press clacks each time its lever comes back up."
      : "A sharp clack comes from the lower workroom, followed by the scrape of a tray. The sounds repeat at the same pace.";
  const stair = hasChapter5Visited(s, "signalLanding")
    ? "Beside the lower doorway, the narrow stair leads back to the landing beneath the signal tower."
    : "Beside the lower doorway, the foot of a narrow stair catches a little light before turning out of sight.";
  return [cover, upper, lower, stair].join(" ");
}

function guideLampChoice(s: Chapter5SaveState): string[] {
  const guards = getBriarholdInnerPostGuards(s.briarhold, s.brackenDefeated);
  return [
    "The reflector's wide mouth faces a shallow light channel that branches above the stair and continues deeper into the inner wall. A thin line escaping beneath the shutter makes a pale stripe beside the landing rail; through the opening you can follow it down toward the central junction. Raising the shutter would send the lamp's full light along those passages, showing the steps and floor where you have been feeling your way through shadow.",
    `“Anything the Briars want shut, we probably want open,” Mara whispers. She touches the cord binding the stems, then looks through the opening at the inner post. ${guards > 0
      ? guards === 1
        ? "The remaining guard is facing the stair. She draws back beside its stone cheek. “He'll see us here as soon as that light reaches the steps. We should get him away from the post first—or be ready for him.”"
        : "Both guards are still at their chairs. She draws back beside the stone cheek. “That light will show us on the stairs as clearly as it shows the way down. We should get them away from the post first—or be ready for them.”"
      : s.briarhold.guardsDistracted && !s.brackenDefeated
        ? "Their chairs stand empty, and the guards' voices come from the receiving yard. “They're away from the post. We could have a clear view of the passage before we go down.”"
        : "The cleared post lies quiet beneath the stair. “I'd like to see where we're putting our feet.”"}`,
  ];
}

export function getChapter5SceneParagraphs(state: Chapter5SaveState, companion?: Companion): string[] {
  if (state.view === "hub" && state.hubInterlude) return getChapter5HallwayParagraphs(state, companion);
  const aftermath = getChapter5AftermathParagraphs(state);
  if (aftermath) return aftermath.filter(Boolean);
  const b = state.briarhold;
  let paragraphs: string[] = [];
  switch (state.view) {
    case "opening": paragraphs = [
      "The Relay's overturned lamp still smells of scorched oil when you leave the captured ledger behind. Its surviving columns have given you a place in the Rainroot woods and the bearings of a ridge from which to find it. Beside Lio's transfer row, the instruction to move the prisoners before dawn is written in the same careful hand as the ordinary cargo entries. Mara reads that line once more, pressing a finger beside her brother's name before she follows you into the night.",
      "Beyond the station, the path narrows between wet roots and shoulder-high fern. You keep your light hooded as you climb, stopping at breaks in the trees to match the ridge against the coordinates. Farther east, a few honest road lanterns show through the Rainroot canopy; ahead of you, behind a low bank of stone, green light leaks through shutters that close whenever anyone passes beneath them.",
      "Mara draws Lio's blue courier knot snug around her wrist so its loose end cannot catch on a branch. She has been quiet since the ledger, but when the waystation's receiving bell reaches you through the trees, she moves alongside you. “He told us to follow clever,” she whispers. “I am trying.”",
      "Through the firs below, a wagon track curves down to a gate in the station wall. A moving lamp throws the gateposts into view, then passes behind a stack of cargo. The path beneath your feet joins that track beyond the next stand of trees. You raise a hand and stop behind a root bank, letting your breathing settle while Mara crouches beside you. You have barely glimpsed the men watching the gate. Before going closer, you need somewhere to collect yourselves, check the party, and watch long enough to make a plan.",
      "You turn to search the slope above the path. Mara touches your sleeve and points between two leaning firs: a broken stone wall stands on a higher shelf, with the remains of a timber roof sagging behind it. Old paving slabs are stacked beside its empty doorway; it looks like a shelter left by roadworkers. From behind that wall, you would have cover and a view down toward the station. You follow her pointing hand, then sweep two fingers along the line of trees leading uphill. She nods and gathers the loose end of her strap against her chest, ready to follow.",
    ]; break;
    case "overlook": paragraphs = [
      "The shelter's roof has fallen inward, leaving a dry pocket beneath the surviving wall. From there you can see Briarhold fitted into the hillside: an old stone waystation with its public lantern brackets hooded in thorn-shaped iron. Night lies thick in the firs, but the yard is still at work. A receiving wagon stands below the gate while men unload bundled poles and folded canvas. Farther inside, someone holds a lamp beneath a second wagon as its driver tests the wheels. “Last load before first light,” a voice calls from the gate. “Get those screens fitted.” A heavy clunk answers from a low, warmly lit window.",
      "Below the low window, a ribbon of runoff slips between pale drainage stones and disappears beneath the station wall. The channel takes a longer route than the gate, but the guards' lamps never reach it. Higher up, three narrow openings face the yard, each with an outer shutter and a colored glimmer behind it. A worker pauses with a bundle against his knee and looks up at them; when a shutter lifts, he carries the bundle toward the gate.",
      state.recoveryUsed
        ? "Fresh bandages sit securely beneath your clothing, and the party's first-aid supplies have already done their work. Mara checks the paths while you adjust straps and put away anything that could knock against stone. The shelter remains a useful place to survey the gate before descending, but you have used its one recovery pause."
        : "Here, hidden by the wall, there is time for food, water, and fresh bandages before the approach. Once you are ready, you can descend toward the receiving wagon or follow the runoff to look for a service entrance. The drainage channel lies below the guards' view, while the wagon offers cover that shifts whenever the driver moves his load.",
      chapter5CompanionBeat(companion, "approach"),
    ]; break;
    case "ridge": paragraphs = [
      "The path drops from the shelter beneath a stand of leaning firs. Through their branches the receiving gate looks close enough to touch, but a wash of lamplight lies across the last open stretch. You crouch behind a root bank while the wagon driver shifts his reins, waiting to see which guard follows the movement.",
      "Mara presses her palm against your arm and points downhill. Water has darkened a second trail beneath the low window, where discarded cord has snagged on the fern stalks. You can stay on the ridge toward the gate or follow the runoff down along the darker side of the wall.",
    ]; break;
    case "runoff": paragraphs = [
      "Cold water works its way around your boots as you descend beside the drainage stones. Small metal shavings gleam in the silt, mixed with wax crumbs and short lengths of stiff thorn cord. From the window above comes a steady metal clack, followed by a woman's voice correcting whoever is feeding it.",
      "You stop whenever a worker crosses the lit window, keeping beneath the overhang until his shadow has gone. Farther along, the stream ducks under a grated opening in the wall. Mara lifts a twig from the grate and tests the lower hinge with her fingertips, careful to keep the iron from rattling against the stone.",
    ]; break;
    case "culvert": paragraphs = state.checks.culvert?.success ? [
      "The grate stands against the outer wall, its lower edge supported by the stone Mara pushed beneath it. Water runs through the space where the bars crossed the opening. You crouch beside the gap and adjust your pack for the crawl; inside, the channel slopes beneath the workshop floor, where the press clacks overhead.",
      "Mara lowers herself beside you, listening to the receiving guards through the stone overhead. A guard interrupts the count to ask how many bundles are still on the wagon. The driver answers, and the numbers start again, faster now. You wait for their voices to rise before moving toward the open culvert.",
    ] : state.checks.culvert ? [
      "The grate sits crooked in its frame, with its lower corner caught beneath the stone lip. Rust flakes drift away in the runoff. Mara crouches beside the opening, runs a finger along the trapped edge, and looks up toward the workshop window as another shadow crosses the light.",
      "She draws her sleeve over her wet hand and points back along the drainage stones. “The wagon is still at the gate,” she whispers. “We can go back along the ridge and use its load for cover.” Above the culvert, the guards continue counting bundles.",
    ] : [
      "You crouch beneath the workshop window, where a heavy iron grate closes the mouth of the drain. Water pushes through its lower bars and curls around your boots. One corner has sunk into the channel's stone lip; when Mara brushes silt from the hinge, rust comes away beneath her fingertips. Beyond the bars, the channel disappears into darkness under the floor.",
      "You wrap your sleeve around a crossbar and feel for footing among the submerged stones. Raising the sunken corner would let the grate swing clear of the opening. Mara settles beside the hinge, ready to catch it before the iron can strike the wall, and you wait for the next clack of the workshop press.",
    ]; break;
    case "gate": paragraphs = [
      "You reach the last dark fold beside the receiving wagon. Damp sacks, bundled poles, and folded canvas hide most of its bed, leaving a narrow passage between the load and the wall. Iron hinges protrude from the straw around a stack of wooden screens. A guard holds a lamp over the driver's tally while his partner counts the fittings aloud. “The escort gets these tonight,” he says when the numbers disagree. “Count them onto the ground if you have to.” Both men look down at the page, leaving the space along the wheels in shadow.",
      "A loose fold of canvas hangs over the wagon's far side, screening the gap between the sacks and the wall. Beside the wheel, another bundle waits to be carried through the gate; the driver keeps glancing toward it while the guards argue over his tally. Mara folds the bright end of Lio's knot under her cuff. She follows your gaze from the canvas to the waiting bundle, ready either to slip behind the load or walk beside you as though you have come to help carry it.",
    ]; break;
    case "landing": paragraphs = [
      b.entry === "culvert"
        ? "The passage from the sheltered court leads up behind the receiving wall. Empty supply baskets screen the landing from the yard. Through the wicker, you see lamplight move as a guard passes outside."
        : b.entry === "assault"
          ? "Beyond the receiving gate, you draw Mara into a recessed service landing behind the supply racks. The wagon and the defeated gate detail are out of sight from here, but the alarm carries through the wall. A worker hastily shuts an outer door, leaving you in a narrow strip of shadow beside the inner passage."
          : "You pass behind the receiving wall into a recessed service landing, out of the tally lamp's reach. Empty supply baskets stand between you and the wagon yard. You listen there until the driver and guards resume their count, keeping Mara below the gaps in the wicker where a face could catch the light.",
      "Ahead, the rail along the receiving wall ends beside a thick stone pier. Voices and work sounds carry from the passages beyond it. Mara points toward the sheltered side of the opening.",
    ]; break;
    case "hub": paragraphs = [
      hubSurvey(state),
      b.innerDoorOpened
        ? `Across the hub, the inner door stands open beside its iron-bound frame. ${state.lioSeen ? "The passage you followed to the inspection grille bends toward the room where you saw Lio." : "A strip of lamplight lies across the first bend of the passage beyond it."} Mara looks there first whenever a sound comes from within, then makes herself turn back to the nearby rooms.`
        : b.guardsDistracted
          ? "Across the hub, the inner guards' chairs stand empty. Their footsteps have gone toward the receiving yard in answer to the lantern signal, leaving the inner door unattended. Its lock catches the light beneath the handle."
          : `Across the hub, ${b.investigatorRemoved === "none" ? "two guards hold" : "one guard holds"} an iron-bound inner door. Orders carry through the guarded passage. Mara studies the door without moving toward it, holding her wrist inside her sleeve where Lio's knot cannot show.`,
      awarenessParagraph(state), chapter5CompanionBeat(companion, "entry"),
    ]; break;
    case "workshopPlan": paragraphs = [
      "At the foot of the service stair, you stop short of the lamp. Heat from the wax stove reaches the doorway. A man lowers the press lever while a woman in a leather apron checks the sheet beneath it. As he lifts the lever, its linkage clacks against an iron stop. Both keep their backs to the stair.",
      "The cooling rack offers cover across the lit aisle. Mara points to it, then to the east stair beyond it. You could cross to the rack one at a time on the noise of the press, step out and confront the workers, or try to slip all the way to the east stair without stopping.",
    ]; break;
    case "workshopCaught": paragraphs = [
      "The sealwright moves between you and the press, hammer in hand. The laborer sets the lever down. The alarm cord swings beside her shoulder.",
    ]; break;
    case "workshop":
      paragraphs = state.workshopResolved ? [
        `You cross to the workbench beside the open press. ${state.workshopResolution === "bypassed" ? "Water splashes in the quenching trough beyond the outer partition, where the supervisor has taken the laborer to scrub the spoiled batch. Her orders carry up the service steps while you work beside the lamp." : "The supervisor sits bound and gagged beside the pier, her hammer and workknife laid beneath the cooling rack."} Close beside the lamp, you can read DESSA FLINT scratched into the handle of the stamp chest. Finished packets stand in a shallow dispatch crate; the top sheet bears a royal heading, and soft red wax gleams around its fastening strip.`,
        state.porterAtWorkshop ? state.porterFreed
          ? state.carriageStage === "rescued" ? "Orren has taken the water jug to the sheltered service court, where the others are gathering. His opened cuff lies beside the press, with the chain lowered onto a folded sack."
            : "Orren waits in the screened recess with a water jug held between his knees. A clean strip of cloth covers his injured wrist, and the opened cuff lies beside the press. When you look toward him, he touches the jug's handle and nods, ready to move with the rescued party."
          : state.workshopResolution === "bypassed"
            ? "Beyond the partition, the man's chain scrapes over the trough's stone lip. The supervisor tells him to scrub faster. Mara listens with one hand closed around a strip of packing cloth; the man's cuff key still hangs from the woman's belt."
            : "The laborer stands beside the press, the short lead from his wrist cuff clipped to the frame. He watches the supervisor's belt, where a small iron key hangs beside an empty knife sheath. Mara lifts the loose chain onto a folded sack to take its weight off his hand."
          : "The laborer shelters beside the cooling rack, watching the outer service steps while you examine the bench.",
        b.shimFound
          ? "The empty hook beside the lamp shows where you took the lock shim. Mara keeps its narrow spring wrapped in cloth, ready for the records desk; the seals and the larger tools remain where Dessa left them."
          : state.drawerLatchKnown
            ? "A narrow spring tool hangs from a hook beside the lamp. Mara points to its thin, bent tip. “That could lift the catch on the records drawer.”"
            : "A narrow strip of sprung metal hangs beside the lamp among the press tools. Its thin tip is worn bright.",
        b.workshopDisabled
          ? "Beneath the bench, the disconnected coupling rests on the cloth where you lowered it. A fresh root brace has stopped short of the opening through the inner wall, and the feed cord hangs slack beside it. This part of the Briar machinery remains disrupted."
          : "On the far side of the press, a mechanical feed carries fresh root braces through an opening in the inner wall. Close enough to follow its cord now, you crouch beside the bench and find a coupling marked REPLACEMENT BRACES — THORNROOT SENTRY. A removable pin holds the two sections together. You could disconnect the line here and disrupt the Briar machinery.",
      ] : state.carriageStage === "rescued" ? [
        `The workshop press stands silent. A woman in a leather apron is wrapping tools beside an open travelling bag. She looks up when you enter, her hand pausing over a small plate. Her eyes move from your weapon to Lio standing beside Mara. ${state.porterAtWorkshop ? "The laborer remains beside the press, holding his cuffed wrist against his chest while she packs." : "The laborer has backed into the recess beside the cooling rack."}`,
      ] : [
        "From the pocket behind the cooling rack, you and Mara watch through a gap between the trays.",
        `Beyond the rack, a man eases a long lever down, lowering a die into the soft wax while a woman in a leather apron checks the papers beneath it. As he raises the lever, its linkage snaps against an iron stop. Red wax glistens in a pot beside her lamp. ${state.porterAtWorkshop ? "When he reaches for a cooling tray, the short chain draws taut. One end hangs from his wrist cuff, the other clips to an iron eye on the frame. He shifts the cuff higher on his sleeve and takes the lever again." : "His sleeve catches beneath a tray. He tugs it free and takes the lever again."} “Square to the edge,” the woman tells him. “That seal has to pass a roadwarden's lamp. The escort leaves before first light, with every packet finished.” She sets a rejected impression aside and slides the next sheet into place. An alarm cord hangs beside her shoulder.`,
        state.workshopResolution === "bypassed"
          ? `The pair have returned from the outer trough. The man sets the scrubbed plates beside the stove. ${state.porterAtWorkshop ? "The woman clips his lead back to the press before lifting a plate to check it." : "The woman lifts a plate to check it."} He glances once toward your recess before lowering his eyes to the press. A broad lamplit aisle lies between your cover and his place at the machine.`
          : "The laborer looks toward the cooling rack each time he sets a tray aside. The woman keeps her eyes on the next impression. You wait to catch his eye, ready to whisper as the lever comes back up.",
        chapter5CompanionBeat(companion, "workshop"),
      ]; break;
    case "ledger":
      if (!state.ledgerResolved) paragraphs = state.carriageStage === "rescued" ? [
        "At the sound of your approach, the records officer looks up from the lit desk, pages clutched against his coat. Lio stands free beside Mara in the doorway. The officer looks toward the passage behind you, then at the woman still cuffed to his desk, and slowly lowers the papers. You step between him and the service exit.",
      ] : state.ledgerOfficerDistracted ? [
        "The officer has stepped through the side opening to investigate the receiving tally. From behind the storage crates you can hear him checking its pegs, muttering about workers who cannot keep a count. The woman remains cuffed beside her chair, listening with her pen suspended above the page.",
        "You have an opening to meet him at the turn, away from the desk and the captive. Mara watches the side opening while you measure the few steps from your cover to the partition. His weapon hangs on the side nearest the stone return. A length of packing cord hangs over the nearest crate. He mutters another complaint over the tally, his voice carrying clearly into the passage, and Mara looks toward you as his boots begin to shift.",
      ] : [
        `${state.workshopResolved ? "You wait outside the doorway until the officer leans across the woman’s page. As he corrects her work, you step over the raised threshold." : "You slip inside on a clack from the workshop press below, using it to cover the soft scrape of your boot at the threshold."} You turn left and crouch with Mara behind the pair of storage crates at the near end of an unused desk. Its lamp is cold. From the aisle end of the crates, you can see the far desk in the pool of lamplight.`,
        "At the desk, a woman works over a page while a records officer stands beside her chair, watching her pen. When she reaches for fresh ink, a short chain draws tight between a cuff on her wrist and an iron staple fixed to the desk. The officer taps his ruler against the edge of her work. “Again. Leave out what I told you to leave out. The escort needs clean copies before the lamps are trimmed.” From the yard, someone calls for the last load's papers. He raises his voice just enough to answer, “When they're signed.” The woman lowers her head and resumes writing, shifting her chained hand so it will not drag across the wet ink.",
        "The officer glances toward your hiding place. You stop moving while his gaze rests on the stacked crates, waiting until he turns back to correct the woman again. Between your cover and the desk, lamplight falls across the open aisle. Beyond the far end of the spare desk, a receiving tally hangs in a recess along the same wall. A rattle there could draw him away from the captive.",
        chapter5CompanionBeat(companion, "ledger"),
      ];
      else if (state.mapWaypoint === "l02") paragraphs = [
        "The officer sits bound beside you at the tally recess. Across the aisle, the clerk is still cuffed to her writing desk. Mara watches the doorway from behind the crates, ready to cross when you are.",
      ];
      else paragraphs = [
        "The officer sits bound beside the tally recess while you and Mara stand beside the writing desk. The oil lamp lights the iron cuff's edge, where dried ink has gathered in the hinge. Shallow scratches follow the chain's path across the writing surface.",
        state.clerkFreed
          ? state.carriageStage === "rescued"
            ? "The opened cuff rests beside the empty chair. Sella Reedmere is waiting with the rescued party in the sheltered court; before leaving the desk, she showed you the office stock and handling marks she knew from her work at Westroot. Her pen lies across the last unfinished column."
            : "Sella Reedmere waits behind the crates at the spare desk, away from the lit aisle. She flexes her freed wrist while listening toward the door, ready to wait here until you can get the other captives out. “Westroot route records,” she whispers when you ask about her work. “They brought me here to make their transfers look ordinary.” She nods toward the loose instructions. “The paper and handling marks are genuine office stock. I used the same at Westroot.”"
          : "The woman's cuff is tethered to an iron staple beneath the desk. Its retaining pin projects toward the aisle, and Mara kneels beside it, first showing the woman her empty hands. When the woman nods, Mara reaches beneath the desk to test the pin's housing.",
        "Beneath the glass writing surface lies a fixed signal chart, its three columns worn pale where fingers have followed the rows. Beside the lamp, the labels and pane marks are clear. The chart belongs to the old waystation's shutters and sits beneath the fitted edge of the glass.",
        b.spareKeyFound
          ? `The drawer stands open beneath the glass. Its spare inner-door key is wrapped beside Mara's shim, while the loose papers remain where the clerk left them. ${b.innerDoorOpened ? "You have already used the key to release the inner lock; the passage beyond the hub is open." : "The key will open the inner lock once its guards have been drawn away or defeated."}`
          : state.clerkFreed
            ? "Sella has told you that a spare inner-door key is kept in the lower drawer. When Mara tests its join, a brass latch holds it shut; a thin spring tool could reach the catch."
            : "The lower drawer is shut beneath a brass latch. Mara tests the join with a fingernail and stops before the wood can creak; a thin spring tool might reach the catch.",
        !b.spareKeyFound && !b.shimFound && state.workshopResolution
          ? "Mara draws her hand back. “There was a thin metal shim hanging beside the lamp in the workshop. I think it would reach the catch.”"
          : "",
      ];
      break;
    case "signalLanding": paragraphs = [
      "The workshop stair and the green-lit stair down to the inner post meet on a dark timber landing. A fixed ladder climbs from the east side through an opening in the ceiling. Its foot stands out beyond the guard stair's stone cheek, across a stretch of bare boards. You stop short of the stair mouth and listen before crossing.",
      b.lanternsRestored
        ? "The guide lamp's shutter stands open. Its brass reflector sends amber light down the guard stair and into two branches in the inner wall. Broken briar stems lie beside the mounting bracket."
        : state.goldChannelUncovered
          ? "Woody briar stems cross the guide lamp's iron shutter and jam its hinge. The shutter covers the reflector itself, with just a slender amber line along its edge. Two channels open beside the lamp."
          : "An iron shutter covers the amber guide lamp beside the guard stair. A thin glow escapes past the thorn stems laced across its face.",
      ...(!b.lanternsRestored && state.goldChannelUncovered ? guideLampChoice(state) : []),
      state.brackenDefeated || b.doorDetailDefeated
        ? "The inner post is clear. Its chairs stand askew beside the iron-bound door."
        : b.guardsDistracted
          ? "The chairs at the post are empty. You can hear voices toward the receiving entrance."
          : "A chair scrapes at the inner post below. From the top of your ladder, someone shifts their weight on the deck."
    ]; break;
    case "lanterns": paragraphs = !state.signalOfficerDefeated && !state.brackenDefeated ? [
      state.mapWaypoint === "s04"
        ? "You draw close while the signal officer checks the wagons. A brass speaking tube is within his reach."
        : state.mapWaypoint === "s02"
          ? "You step off the ladder onto the open deck. The signal officer faces the yard, close enough to see anyone who touches the pane rack. A brass speaking tube is within his reach."
          : "The signal officer watches the yard, close enough to see anyone who touches the pane rack. A brass speaking tube is within his reach.",
      "You can rush him while he faces the yard or climb back down. If you go for him, subdue him before he can call down to the inner post.",
    ] : [
      state.brackenDefeated
        ? "The signal officer has gone. Three shuttered lanterns stand along the west openings above the yard."
        : "With the signal officer subdued, you cross to the pane rack on the south side. Three shuttered lanterns stand along the west openings above the receiving yard.",
      "A brass speaking tube comes through the far wall. A man's voice carries faintly through it from somewhere below. From the yard and the approach, the wagon crew can see the three panes in the same order.",
      "Each position takes a colored pane marked red triangle, blue circle, green square, or amber star. The shutters hide the panes while you arrange them. The transmission chain opens all three together.",
      b.alert === "alerted"
        ? "A voice from the yard calls that the inner post is holding the door."
        : b.invalidSignals > 0
          ? "The foreman keeps looking up after the unexplained signal. A second meaningless arrangement will bring a general alert. The fixed chart is still in the records room."
          : "Between loads, the foreman glances up for a signal. He can call an order in through the receiving entrance to the inner post.",
    ]; break;
    case "investigator": paragraphs = [
      "The shutter chains settle. In the yard the foreman calls through the receiving entrance. A second voice carries up the ladder well. One of the inner guards has come up to the landing to find out who sent the code.",
      "Mara pulls you low behind the timber well rail. The guard climbs one-handed, his lamp clipped to his belt. He has to reach up and grip the rim before he can step onto the deck, with his weapon still sheathed.",
      "His lamp throws a shifting line across the boards. Below, someone asks what he has found, and he pauses on a rung to answer.",
    ]; break;
    case "guardPeek": paragraphs = [
      `You stop at the bend and lean just far enough to see ${b.investigatorRemoved === "none" ? "two guards seated beneath the green lamp" : "the remaining guard seated beneath the green lamp"}. The inner door is behind them. Mara catches your sleeve before you step into the light.`,
      "The passage past the corner is bare stone. Anyone crossing it will be seen. You can draw back and look for a diversion, or step out and answer the post.",
    ]; break;
    case "guardChallenge": paragraphs = [
      b.alert === "alerted"
        ? "The guard brings his weapon up to cover the passage. “Hands where I can see them.”"
        : "Your boots scrape in the open passage. The nearer guard rises and puts a hand on his weapon. “Hold there. Who sent you?”",
    ]; break;
    case "door": paragraphs = [
      state.brackenDefeated
        ? "The inner door stands open. Beyond its empty post, the inspection passage leads past the route table to the adjoining cells. The guards abandoned their posts when Bracken escaped."
        : b.innerDoorOpened
        ? "The inner door rests against its stop, exposing a short passage in the thickness of the old wall. At the far end, a grille admits a narrow view of the chamber beyond; Mara approaches the slit with one hand against the masonry, keeping herself out of the brighter light."
        : b.guardsDistracted
          ? "You reach the inner door after the guards have gone to answer the receiving-yard signal. One chair is still pushed back at an angle, and a cup trembles beside it as footsteps descend the outer stairs. Beneath the handle, the lock waits untouched. If you have found the spare key, you can use the diversion to enter quietly."
          : `From the shadow of the stone pier, you watch ${b.investigatorRemoved === "none" ? "the two guards" : "the remaining guard"} at the inner door. ${b.alert === "alerted" ? "The alarm has brought a weapon into every hand, and no signal from the yard will draw this post away now." : "The duty key hangs close to the guard's belt, beyond any careful reach from where you stand."} You can take the key by defeating this detail, but an open attack will alert everyone farther inside.`,
      !b.innerDoorOpened ? "Warm air slips beneath the door, carrying paper dust, lamp oil, and the slow creak of something heavy moving on a rail. Mara hears it too. She turns her wrist inside her sleeve, touching the hidden blue knot while you decide how to pass the post." : "",
    ]; break;
    case "grille": paragraphs = state.lioSeen ? [
      state.brackenDefeated
        ? "Through the inspection grille, you can see the broken fittings around the route table and the door Bracken used to escape. Beyond the table lies the sloping floor where Lio's cart stood; you have already shown him that his sister is here."
        : "Lio keeps his head bent over the tally board, but his gaze lifts toward the grille whenever the room gives him a moment. He already knows you are here. Mara stays below the slit, resisting the urge to answer every glance, while you study the approach to the route table.",
    ] : [
      "You put your eye to the grille and find a room wider than the passages that led here. An old route table occupies its center, its surface crowded with seal plates and green-marked instructions. Beyond it, Lio sits on a low wooden cart with a writing board across his knees. One wrist is cuffed to its side. The floor slopes toward an open doorway, where a steep flight of stone steps descends into darkness. A brake beside the seat holds the cart in place.",
      "For a moment Mara cannot seem to draw breath. Her hand closes around your sleeve as Lio shifts beneath the lamp: thinner than she remembers, with a scrape along his cheek, but moving under his own strength. When the man at the route table turns to check a stack of instructions, Lio rubs out a route mark and replaces it with different shorthand. He hides the change beneath the next entry before anyone looks back toward the cart.",
      "Mara leans toward the slit, his name nearly on her lips. Before she can speak, Lio looks up and sees her. His fingers pause against the tally board; then he places one across his mouth. Mara lowers herself into shadow and lifts the blue knot just high enough for him to see. He gives the smallest nod, bends over his work again, and leaves the false route intact.",
      chapter5CompanionBeat(companion, "grille"),
    ]; break;
    case "crown": paragraphs = state.brackenDefeated ? [
      "The route table's green instruction plates lie scattered among the broken fittings. The Thornroot Sentry has collapsed, and the remaining guards have either fallen out of the fight or abandoned the room. Bracken's personnel passage has closed behind his wounded escape, leaving a streak of blood beside its latch.",
      ...(!state.brackenLootClaimed ? ["His sabre lies beneath the route table where it fell during the fight. Its steel edge catches the lamplight beneath a broken instruction board."] : []),
    ] : [
      "You ease into an alcove beside the old stone console, where Mara crouches below the lip with Lio's blue knot gripped in her hand. Across the room, the man you watched through the grille stands at the old route table amid open ledgers and stacks of sealed instructions. Ink stains his cuffs; a weapon hangs close beneath the edge of his coat. Beside him stands a tall figure built from bound roots, its knotted arms braced against the floor. It shifts its weight with a dry creak.",
      b.alert === "quiet"
        ? "The man raises his head as though expecting another clerk. Then his gaze settles on your weapon. He lays his pen across the ledger with deliberate care and draws a sealed plate toward him, watching you over the table's edge."
        : b.alert === "suspicious"
          ? `The man's ledger lies open beneath a pen he has set aside. He studies the entrance with a crease between his brows, turning a sealed plate slowly against the table. ${b.investigatorRemoved === "silent" ? "The root-bound sentry leans forward as your shadow reaches the floor." : "A guard beside him raises his shield and takes a step toward the passage."}`
          : `The man has pushed the ledgers aside and spread his sealed plates within reach. ${b.investigatorRemoved === "silent" ? "A guard stands at his shoulder, weapon drawn." : "Two guards hold opposite sides of the table, their weapons drawn."} As you reach the alcove, the root-bound sentry turns toward you and drags one foot across the stone.`,
      "“Who are you?” the man asks. He holds the sealed plate against his cuff, his gaze following the edge of the console. “Captain Bracken Voss. This room is under my command.” Beyond his shoulder, Lio tightens his grip on the writing board.",
      ...(state.brackenAnswered ? [
        "“We've come to take Lio home and free the others you've pressed into labor.” You keep your weapon low. “Let them go.”",
        "Bracken weighs the seal in his hand. “You've come a long way from the public road. Put down your weapons. We can enter this as a misunderstanding, and you can go on your way.” He lays the seal beside the open ledger, as though all that remains is to make the entry.",
      ] : []),
      state.signalOfficerDefeated
        ? "A flared brass mouthpiece projects from the side wall. The speaking tube is silent."
        : "A flared brass mouthpiece projects from the side wall. A voice sounds faintly through it. “Tower to table. Awaiting orders.”",
      b.workshopDisabled
        ? "The Sentry tugs at the feed cord running into the workshop wall. It comes away slack, dragging across the paving. A gap in the bindings around one arm stays open as the creature settles its weight. Mara follows the cord with her eyes, then gives you a quick nod."
        : "",
      b.lanternsRestored
        ? "Warm gold lamplight filters through a high opening in the wall. It picks out the uneven paving and the stone lip above the loading steps. Green arrows painted on loose boards point across the joints between the stones. Bracken glances toward the opening, then starts to gesture with his seal toward one of the boards. His hand pauses. He lowers the plate and shifts behind the table, his eyes returning to your feet."
        : "Green-glass lamps leave the room's lower corners in shadow. Painted arrow boards lean against the table and cover stretches of the old paving. Bracken turns his sealed plate toward you, then looks down at the space between your boots and the nearest board.",
      chapter5CompanionBeat(companion, "crown"),
    ]; break;
    case "carriage":
      if (state.carriageStage === "secure-carriage") paragraphs = [
        "The cart gathers speed. Beyond the open doorway, the stairs fall steeply into darkness. Lio grips the side with his free hand and wrenches at his cuff. The iron holds.",
        "“The wheel!” Mara shouts, pointing to a loose wooden bar beside his seat. Lio grabs for it. You can reach the cart before it reaches the steps.",
      ];
      else if (state.carriageStage === "set-brake") paragraphs = [
        "The wooden bar bends against the wheel. The cart shudders under your hands. Mara catches Lio's free hand. “Stay with me!”",
        b.lanternsRestored
          ? "Amber light falls across the handles beside the seat. A brass rod runs from one of them straight to the wheel. There is the brake. You reach for it."
          : "Two handles jut out beside the seat. A painted arrow points toward one, but the rods beneath it disappear into shadow. You reach past the wheel to find which handle works the brake.",
      ];
      else if (state.carriageStage === "free-lio") paragraphs = [
        "The cart is still. You ease your weight off it. The brake holds. Mara climbs beside Lio and takes his face between her hands. He is shaking.",
        "His wrist is still cuffed to the cart. You find the pin holding the cuff shut, just behind the seat. Lio holds his arm steady while Mara helps him turn toward you.",
      ];
      else paragraphs = [
        "Mara stays beside Lio after the restraint has opened, one arm around his back while he tests his weight on the floor. Up close, the marks of captivity are harder to overlook: a sleeve rubbed thin against the cuff, ink worked into his fingers, the careful way he draws breath before moving. She brushes a strand of hair out of his eyes as though they were standing in the doorway at home, then pulls him close again.",
        "Lio looks from his sister to you. “I kept thinking someone would notice the routes,” he says. His voice catches, and he has to swallow before he can continue. Mara loosens her hold enough to show him the blue knot. “We did.” For a while he holds that little loop of cord between his stained fingers, feeling the familiar weave without trying to say anything else.",
        state.porterFreed && state.wardenFreed
          ? "Lio looks along the passage to the open cells. Their release bar rests against the wall, and the voices of the people you brought out carry from the sheltered court. He takes Mara's hand before you return to the others, leaving the stopped cart and its opened cuff behind."
          : "Lio looks along the service passages, turning carefully while he keeps Mara's hand in his. “There are others here,” he tells you. “They took some of us out to work. We have to bring everyone back.” The broken Sentry lies between the table and the cart, and Bracken's surviving commands have lost their guards. For the first time since entering Briarhold, you can plan the next move with Lio standing beside you.",
        chapter5CompanionBeat(companion, "reunion"),
      ];
      break;
  }
  return paragraphs.filter(Boolean);
}

export function getChapter5WorkshopDiversion(porterAtWorkshop: boolean): string {
  return [
    "When the laborer reaches for a cooling tray, you catch his eye through the rack and raise a finger to your lips. Mara shows him the blue courier knot sheltered beneath her cuff. “We came for the prisoners,” she whispers as the lever clacks against its stop. His hand tightens around the tray. You point to the outer service steps, then to the stack of spoiled impressions beside the stove.",
    "He takes a slow breath and feeds the next sheet crookedly beneath the plate. Wax squeezes over its edge and runs across the copies below. The supervisor catches his arm before he can pull the tray away. “All of them? The driver is waiting.” She looks toward the alarm cord, then down at the spoiled batch, and snatches the tray off the press.",
    `${porterAtWorkshop ? "She unclips the lead from the press and wraps it around her fist. The cuff stays locked around his wrist." : "She pushes the spoiled batch into his hands and points to the outer steps."} “Trough. Scrub them clean while the wax is soft.” He shoulders the tray and goes down the outer steps ahead of her. Water begins splashing beyond the stone partition; her voice follows, counting the wasted sheets. You cross to the bench with Mara close behind. ${porterAtWorkshop ? "At the doorway she pauses to listen, then murmurs, “We can use this opening. We still have to get him out.”" : "Mara keeps watch beside the doorway while you examine the waiting packets."}`,
  ].join("\n\n");
}

export const CHAPTER_5_ACTION_NARRATIVE = {
  crossRidge: "You climb toward the shelter in silence, keeping the fir trunks between you and the lamps below. At a patch of loose stone you turn and hold out a hand; Mara takes it, placing her boots where yours have found firm ground. A low gesture brings her beneath the broken wall, and you ease through the empty doorway after her. Ferns push between the old paving slabs, and fallen roof timbers lie undisturbed across the floor. You settle together behind the surviving masonry, let your breathing quiet, and look down toward the gate to begin working out a way inside.",
  recover: "You unpack water and clean wrappings in the shelter's dry pocket, laying your buckles on a folded cloth. Mara helps bind the worst injuries while the wagon below advances a few feet through the gate. By the time you put the supplies away, the party's HP is restored and the straps sit securely over the fresh bandages.",
  takeShim: "You lift the spring tool from its hook while Mara holds the neighboring tools apart to keep them from chiming together. She tests the thin tip against her thumb, then wraps it in a strip of cloth. “That will get behind an ordinary drawer latch,” she whispers, slipping the lock shim into her pocket.",
  retrieveShimAfterDiversion: "From behind the cooling rack, you wait until the supervisor turns to check the quenching trough and the laborer leans into the next stroke. On the clack of the press, Mara slips to the hook beside the lamp, lifts the thin shim, and ducks back beside you. “This should reach the drawer catch,” she whispers.",
  disableWorkshop: "You pull the pin from the workshop feed while Mara lowers the disconnected coupling onto a folded cloth. The cord slackens. The next root brace stops at the wall opening, and the Briar machinery beyond it can no longer draw replacement braces along this line.",
  distractLedger: "When the officer bends over the page, you leave Mara behind the crates and slip past the chair at the spare desk. At the far end, you nudge the hanging tally with a packing strip and duck back along the desk. “If the count is wrong, start it over,” he snaps.\n\nHe leaves the woman chained at her work and steps around the stone return to check the pegs. Mara watches the opening from behind the crates while you wait beside the spare desk.",
  secureLedger: "You take the cord from the crate and edge past the spare desk while the officer faces the tally. As he turns back, you catch his weapon wrist and draw him down beside the wall. Before he can shout, you cover his mouth with a folded cloth. Mara watches the captive and the doorway from behind the crates.\n\nYou bind the officer's wrists and ankles with packing cord, easing the loops around his joints before securing the cloth across his mouth. You slide his weapon under the spare desk, out of reach, and crouch beside him at the tally recess.",
  freeClerk: "You steady the chain while Mara draws the retaining pin from its housing beneath the desk. The cuff opens, and the woman catches it before it can strike the chair. For a moment she only rubs the place where the iron pressed against her wrist. Then she looks toward the tally recess where the officer sits bound and lets herself stand.\n\n“Sella Reedmere,” she whispers. “I kept trying to think how I could get through that doorway.” Mara leads her across the aisle to the spare desk while you keep the doorway in view. Sella settles behind the crates to wait until you can bring the remaining prisoners through.",
  abandonLedger: "You withdraw from the room before the officer turns back from the receiving tally. From the passage you hear his boots cross the boards, then another impatient order to the clerk. She is still chained where he left her. He pauses between orders to listen toward the doorway, and a guard in the passage asks about the rattle. Briarhold is at least Suspicious.",
  readChart: "Mara cups a hand around the lamp so its reflection moves off the desk glass. Beneath it, three labeled columns show the lantern order as seen from the operating platform: left, center, right. You follow each row with a fingertip, matching its colors to the etched marks. Front Gate Alert and Command Center Recall use the same panes in a different order, with very different instructions attached. The fixed chart will remain here if you need to review it.",
  drawerLocked: "Mara presses lightly beneath the drawer's lip, then stops when the wood begins to resist. She points to a narrow brass catch behind the join and whispers, “I can lift that if we find something thin enough. Pulling will only split the front.” She draws her hand back from the catch, leaving the drawer intact until you can return with a suitable tool.",
  drawerOpened: "Mara slips the workshop shim into the join while you hold the drawer steady. The spring tip catches, bends, and lifts the latch with a sound barely louder than a pen crossing paper. Inside, a spare inner-door key rests on a square of worn cloth. Mara passes it into your hand and retrieves the shim; you keep both, leaving the papers beneath the writing surface undisturbed.",
  uncoverGold: "Mara follows the thin amber line around the iron shutter. It is hinged directly over the lamp's reflector. Briar stems are twisted through the hinge and tied across the face. She rests a hand against the frame while you find which stems are taking the strain.",
  restoreGold: "Mara steadies the frame while you work the briars out of the hinge, catching the brittle pieces in a cloth. You swing the shutter aside against its worn stop. Amber light strikes the stair below and spreads over the central paving. The brass reflector sends another branch deeper into the wall toward Bracken's room.",
  unlockDoor: "You fit the spare key beneath the inner door's handle while Mara listens toward the receiving stairs. The wards turn cleanly and release the latch. You guide the door inward with your sleeve against its hinge and set it against the wall, exposing a narrow inspection passage.",
  recognizeLio: "You draw back from the grille before the attendant guard can follow Lio's glance. Mara keeps the blue knot lifted for one more heartbeat, then lowers it beneath the stone sill. “He knows,” she whispers, steadying her breath. She follows you toward the entrance console, keeping low along the sheltered side of the passage.",
};

function guideLampExposure(s: Chapter5SaveState, guards: number, source: "opening" | "returning" | "posted"): string {
  const sighting = source === "returning"
    ? guards === 1 ? "The remaining guard comes back from the receiving yard and looks straight up the illuminated stair." : "The nearer guard comes back from the receiving yard with his companion behind him, and looks straight up the illuminated stair."
    : `${guards === 1 ? "The guard at the inner post" : "The nearer guard at the inner post"} looks straight up the lit stair.`;
  const response = source === "opening"
    ? "The light catches your hands at the shutter. “On the landing!” he shouts. Mara draws back from the mouth of the stair."
    : "He sees that the guide shutter has been opened and calls for someone to check the landing. You hear the shout through the ladder well.";
  return `${sighting} ${response} ${s.briarhold.alert === "alerted" ? "The call carries into the passage." : "An answering cry brings the alarm bell to life."} Briarhold is Alerted.`;
}

export function getChapter5GuideLampOutcome(s: Chapter5SaveState, companion?: Companion): string {
  const guards = getBriarholdInnerPostGuards(s.briarhold, s.brackenDefeated);
  const response = guards > 0 ? guideLampExposure(s, guards, "opening")
    : "The lamp shows the empty post below, the stone lip beside the door, and the edges of the steps you will take to reach it. Mara follows the lit route with her eyes before turning back toward you.";
  return [CHAPTER_5_ACTION_NARRATIVE.restoreGold, response,
    chapter5CompanionBeat(companion, guards > 0 ? "light-exposed" : "light")].filter(Boolean).join("\n\n");
}

export function getChapter5LitSignalOutcome(s: Chapter5SaveState, signal: LanternSignal): string {
  const movement = signal === "receiving-clear" ? "A yard worker lifts the wagon barrier and waves the driver onward."
    : signal === "hold-deliveries" ? "The foreman halts the waiting wagon beside the receiving barrier."
      : signal === "command-center-recall" ? "An answering shout comes from beyond the inner door, followed by hurried boots."
        : signal === "meaningless" ? "The yard workers call questions toward the platform as the unfamiliar lights settle."
          : "A guard at the inner post calls for the door to be held, keeping his weapon turned toward the steps.";
  return ["You pull the chain, opening the three signal shutters above the receiving yard. " + movement,
    guideLampExposure(s, s.briarhold.investigatorRemoved === "none" ? 2 : 1, s.briarhold.guardsDistracted ? "returning" : "posted")].join("\n\n");
}

export function getChapter5CulvertGrateNarrative(check: SkillCheckResult): string {
  const outcome = check.success
    ? "You set your feet against the channel stones and lift as the press clacks overhead. For a moment the crossbar only bites into your palms; then the buried corner scrapes free, sending a ribbon of grit down the stream. Mara catches the frame through a fold of her coat while you ease it around on its hinges. Together you settle it against the wall, and she works a flat stone beneath the lower edge to hold it there. You stay crouched until the next count drifts down from the yard."
    : "You brace against the channel stones and pull as the press clacks overhead. One side rises a finger's breadth, but your footing shifts in the silt before the lower corner comes free. The weight settles sideways, driving that corner beneath the stone lip. You catch the crossbar against your sleeve while Mara steadies the hinge, letting the iron's small scrape disappear beneath the machinery. When you ease your hands away, the grate remains wedged across the opening. The way through is blocked; you will need the receiving gate.";
  return `${outcome}\n\n${checkSummary(check)}.`;
}

export function getChapter5LedgerAmbushNarrative(check: SkillCheckResult, alert: BriarholdState["alert"]): string {
  if (check.success) return `${CHAPTER_5_ACTION_NARRATIVE.secureLedger}\n\n${checkSummary(check)}.`;
  const response = alert === "suspicious"
    ? "From the junction, a guard calls to ask who shouted. You hear him stop to listen, then move farther along the passage. Briarhold is Suspicious."
    : "An answering shout carries from the inner post, followed by hurried orders along the service passage. Briarhold is Alerted.";
  return `You step from the spare desk and reach for the officer's weapon wrist as he turns from the tally. He twists against your grip, catching your sleeve with his free hand. Before you can bring the cloth across his mouth, he cries, “Here! Help!” You draw him down beside the stone return and cover his mouth as he tries to shout again. Mara stays behind the crates, watching the aisle.\n\nYou bind his wrists and ankles with packing cord and secure the cloth, then slide his weapon under the spare desk. ${response} You stay with him at the tally recess until the voices recede.\n\n${checkSummary(check)}.`;
}

export function getChapter5EntryNarrative(route: "culvert" | "receiving-gate", check: SkillCheckResult | null): string {
  if (route === "culvert") return "You crawl through the grate along the dry edge of the drain. Past the workshop, a short ladder leads up to a timber hatch. You lift it and climb into a sheltered court beside a covered cistern. Mara follows and crouches beside you. A passage to the right leads up to the service landing. Briarhold remains Quiet.";
  const action = check.stat === "Heart"
    ? "You step beside the load as though you have been sent to help, taking hold of a bundle before either guard can ask why you are here. Mara follows your lead, keeping her face turned toward the work."
    : "You move with the wagon while its stacked sacks hide you from the tally lamp. Mara keeps close to the wall, matching your pauses whenever a guard lifts his head.";
  return `${action}\n\n${check.success
    ? "The guards return to their count, giving you enough room to pass into the service landing. You leave their light behind before anyone asks for another tally. Briarhold remains Quiet."
    : "One guard catches the extra footsteps and calls after you. You keep moving around the wagon's far end, reaching the service landing while the driver answers his impatient question. The guard stays beside the wagon with his lamp raised toward the inner passage. You have entered; Briarhold is Suspicious."} ${checkSummary(check)}.`;
}

export function getChapter5GuardNarrative(response: "hide" | "silent-ambush", check: SkillCheckResult): string {
  if (!check.success) return `${response === "hide"
    ? "You crouch behind the well rail while Mara presses against the wall. A loose fastening catches your gear and taps the boards. The guard stops at the top rung, holds his lamp over the rail, and sees enough of you to shout."
    : "You wait until the guard steps onto the deck and reaches for his belt. Before you can catch his wrist, he twists away. His shout carries down the well."}\n\nAn answering call comes from the inner door, followed by the alarm bell. The guard backs down the ladder. Briarhold is Alerted, but the direct door route remains available. ${checkSummary(check)}.`;
  if (response === "hide") return `You crouch behind the guard rail on the south side of the well. Mara tucks her coat against the boards as his lantern passes above you. He exchanges a few words with the signal officer and leans over the sill to look at the yard.\n\nHe takes his lamp back down the ladder and calls for the post to watch the tower. He remains on duty. Briarhold is Suspicious. Another meaningless signal will raise the general alarm. ${checkSummary(check)}.`;
  return `As the guard steps onto the deck and reaches for his belt, you catch his weapon wrist and draw him down behind the well rail. Mara takes his lamp before it can strike the floor. You secure him with spare shutter cord while the signal officer leans out to answer another shout from the yard.\n\nThe guard lies breathing beside the rail, his hands secured behind him. His missed report leaves Briarhold Suspicious. Another meaningless signal will bring the general alarm. ${checkSummary(check)}.`;
}

export function getChapter5SignalNarrative(signal: string, state: BriarholdState): string {
  const transmission = "You pull the chain and all three shutters open. The receiving crew look up at the tower. The foreman reads the panes and calls through the receiving entrance. ";
  const results = {
    "front-gate-alert": state.guardsDistracted
      ? `${state.investigatorRemoved === "none" ? "The inner guards hurry" : "The remaining guard hurries"} out through the receiving entrance. From the deck, Mara watches ${state.investigatorRemoved === "none" ? "them" : "him"} pass the wagon on the way to the gate.`
      : state.investigatorRemoved === "none"
        ? "The inner guards hold their post. “Keep the door,” one calls. “The signal room is compromised.” His companion shifts his weapon toward the stairs, and both men settle close to the lock."
        : "The remaining guard holds his post. “Keep the door,” he calls toward the inner passage. “The signal room is compromised.” He shifts his weapon toward the stairs and settles close to the lock.",
    "command-center-recall": "A shouted acknowledgment comes from the inner passage. Boots hurry beyond the guarded door, and a bell begins to ring farther inside the station. Mara lowers her head as a guard looks toward the platform. Briarhold is Alerted.",
    "receiving-clear": "A yard worker lifts the wagon barrier and waves the driver onward, while the inner guards return to their post.",
    "hold-deliveries": "The yard foreman comes out beside the wheels. He lowers the barrier and halts the waiting wagon, making the driver gather his reins with a muttered complaint. The inner guards remain on duty.",
    meaningless: state.investigatorPending
      ? "No matching work signal follows those panes. The crew wait, looking from the lamps to one another, until a guard leaves the inner post to find out who is using the platform. You hear his chair scrape and his lamp chain strike the stair rail. Choose how to meet him before leaving or transmitting again."
      : "The crew recognize a second unexplained activation and call straight into the station. The inner bell answers, doors close, and the remaining personnel prepare for intruders. Briarhold is Alerted; the path to Lio remains open through the direct confrontation.",
  };
  return transmission + results[signal];
}

export function getChapter5BattleAftermath(kind: Chapter5BattleKind): string {
  if (kind === "boss") return "The Sentry crashes to the floor. Bracken staggers back, blood running down his sleeve. He snatches a packet of engraved plates from the table. “The routing cipher!” Lio shouts.\n\nYou move to cut Bracken off. He looks straight at you, then kicks the cart's brake handle up. The cart lurches downhill. Lio is still cuffed to it. Ahead of him, the open doorway leads straight onto the stone steps.\n\n“LIO!” Mara screams. Lio claws at the cuff. He cannot jump clear. Bracken limps toward the side door. You can reach him or the cart. If you chase him, Lio goes down the stairs.\n\nYou turn toward Lio. Bracken slams the door behind him.";
  if (kind === "door") return "You take the duty key from the fallen guard's belt while Mara watches the junction, then turn it in the inner lock. The door opens onto a thick-walled passage. Answering footsteps carry from somewhere beyond its first bend.";
  if (kind === "gate") return "The receiving guards fall out of the fight, leaving the wagon's path into the station clear. Its driver backs away from the scattered tally boards while Mara follows you through the gate and behind the service wall. The alarm has carried ahead of the party; you reach the landing with Briarhold Alerted.";
  return "The investigating guard lies disarmed beside the ladder well, his weapon beyond his reach. The signal officer bolts toward the yard opening and shouts for help. Mara listens at the well while hurried boots cross the passage below.";
}

export function getChapter5BrakeNarrative(lit: boolean, check: SkillCheckResult | null, injury: number): string {
  if (lit) return "You grab the handle and haul it down. Metal shrieks against the wheel. The cart jerks to a stop, a few feet short of the stairs. You hold a moment longer. It stays still. “It's stopped,” you tell Mara. “I've got it.”";
  return `${check.success
    ? "You feel beneath the seat. One rod runs straight to the wheel. You grab its handle and haul it down. Metal grinds. The cart stops."
    : `You pull the handle beneath the painted arrow. It snaps back and strikes your arm${injury ? ` (${injury} HP)` : ""}. Pain shoots to your shoulder. “Here!” Lio points beneath the seat. You find the second handle and wrench it down. The brake catches.`}\n\nThe cart stops short of the stairs. You keep hold until you are sure it will stay. Mara reaches for Lio. ${checkSummary(check)}.`;
}

export function getChapter5Arrival(state: Chapter5SaveState, destination: Chapter5Node): string {
  const routes: Partial<Record<Chapter5Node, string>> = {
    ridge: "You leave the shelter beneath the fir branches, keeping low where the ridge breaks against the receiving lamps. Ahead, the wagon road approaches the gate; the darker runoff trail drops away beneath it.",
    runoff: "You take the downhill branch, placing your boots between the wet drainage stones while Mara steadies herself against the bank. Wax scraps and thorn cord have caught among the stones below the low window.",
    culvert: "You reach the grate under the workshop wall and crouch beside its lower hinge. Water passes beneath it into a shallow stone channel; the receiving guards' lamps remain above and behind you.",
    gate: "You move along the root bank until the receiving wagon fills your view. Its load hides the last stretch beside the wall, while the guards' tally lamp leaves a bright strip across the road.",
    overlook: "You climb back into the shelter's broken wall, leaving the receiving lamps below the fir branches. From this cover you can watch the wagon and trace the runoff below the low window before choosing your approach.",
    ledger: state.carriageStage === "rescued" && !state.ledgerResolved ? "You follow the upper passage with Lio beside Mara. At the lit desk, an officer is gathering pages while a woman beside him watches the doorway." : state.ledgerResolved ? "You return along the records passage and check the officer's bindings by the tally recess before crossing to the lit desk. The crates beside the spare desk still screen the pocket by the stairs." : "You follow the scratch of a pen through the upper doorway and turn left into the pocket behind the spare desk's crates. From the edge of cover you can see the officer beside the woman at the lit desk.",
    workshop: state.carriageStage === "rescued" && !state.workshopResolved ? "The workshop has fallen quiet. You approach its doorway with Lio and Mara, finding the sealwright beside a travelling bag at the silent press." : state.workshopResolved ? `You pass the workshop partition and return to the workbench. ${state.workshopResolution === "bypassed" ? "The workers have gone down the outer steps, beyond the service door." : "The sealwright remains secured beside the pier."} The tools and mechanical feed are within reach.` : "You settle behind the cooling rack, keeping the press and the east stair in sight.",
    signalLanding: state.mapWaypoint === "s00"
      ? "You cross from the foot of the ladder to the guide lamp. Mara listens at the mouth of the guard stair."
      : state.node === "lanterns"
      ? "You climb down one at a time and step onto the lower landing. Mara listens at the mouth of the guard stair."
      : "You pause at the top of the stairs to listen. Beyond the amber guide, a steep ladder rises into the signal tower.",
    lanterns: state.brackenDefeated
      ? "You climb the ladder and step east out of the open well. The signal deck is empty."
      : state.signalOfficerDefeated
        ? "You climb to the deck and make for the pane rack. The officer is still secured by the ladder well."
        : state.mapWaypoint === "s01"
          ? "You skirt the ladder well. The officer has turned to check the wagons, and you can see the speaking tube beside him."
        : "You climb to the last rung and pause. The officer has turned to check the wagons. From here you can see the speaking tube beside him.",
    crown: state.brackenDefeated ? "You return past the inspection grille to the broken fittings around the route table. Bracken's closed escape door lies beyond it, while the way back to the cart remains clear." : "You pass the inspection grille and approach the broad entrance console, keeping Mara on its sheltered side. Beyond it, the route table occupies the center of the room, with Lio's cart visible farther in.",
    carriage: state.carriageStage === "rescued" ? `You return to the stopped cart with Mara and Lio. The brake holds securely. ${state.cellsOpened ? "Along the adjoining passage, both cell doors stand open beside the lowered release bar." : "Lio turns toward the barred side passage and listens before stepping away from the cart."}` : "You cross the broken floor markings toward Lio's cart. Mara runs beside you, watching her brother struggle with his cuff.",
  };
  if (routes[destination]) return routes[destination];
  if (destination === "hub") return state.brackenDefeated
    ? "You return to the service junction beneath the tally racks. Through the open inner door, lamplight lies across the abandoned guard chairs. Mara pauses beside the pier to listen before following you toward the workrooms and the sheltered court."
    : state.briarhold.lanternsRestored
      ? "Amber light from the opened guide lamp lies across the junction. You can see the uneven paving and the narrow gaps beside the stair before setting your feet, guiding Mara around the pier while keeping the stone between you and the inner doorway."
      : `You move around the end of the landing rail and settle behind the hub's stone pier. ${state.briarhold.alert === "quiet" ? "The work sounds divide around the stone, giving you a moment to listen from the deep shadow behind it." : state.briarhold.alert === "suspicious" ? "You pause before the opening until a questioning voice recedes, then use the pier to keep out of the next guard's view." : "Orders carry from the inner passage, and you keep the pier between you and the open doorways as you survey the junction."}`;
  if (destination === "landing") return state.mapWaypoint === "courtApproach"
    ? "You climb from the sheltered court to the service landing. Mara draws close to the baskets as the receiving guards call out another tally."
    : "You leave the hub's junction for the recessed service landing, where empty supply baskets screen the receiving yard. The narrow stair and outer wall give you a smaller pocket of cover than the rooms farther inside.";
  if (destination === "door") return state.briarhold.innerDoorOpened
    ? "You return to the inner doorway. Its released latch rests against the iron plate, leaving the inspection passage open where you passed before."
    : state.briarhold.guardsDistracted
      ? "Keeping close to the service pier, you reach the empty inner post. The guards have gone to the receiving approach, leaving the lock exposed beneath the door handle."
      : "You stop within the service pier's shadow, close enough to study the inner post without stepping into its lamplight. The guard detail still stands between you and the lock.";
  return "You ease through the narrow passage, stopping beneath the inspection grille where the inner chamber's light crosses the wall.";
}
