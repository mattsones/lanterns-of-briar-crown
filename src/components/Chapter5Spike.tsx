import "./chapter5Reader.css";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Button, ChoiceButton, ItemIcon } from "./ui";
import { CHAPTER_5_PORTRAITS, CHAPTER_5_SCENES } from "../data/chapter5Art";
import { getChapter5SceneArtKey } from "../story/chapter5SceneArt";
import { advanceCarriageRescue, canOpenBriarholdInnerDoor, enterBriarhold, getBriarholdBossProfile, openBriarholdDrawer, resolveInvestigatingGuard } from "../game/chapter5";
import { CH5_NODES, bluffChapter5GuardBay, canLeaveChapter5Scene, chapter5MilestoneXp, chooseChapter5WorkshopApproach, distractLedgerOfficer, enterChapter5Culvert, enterChapter5GuardChallenge, freeLedgerClerk, getChapter5Edges, getChapter5AreaName, leaveChapter5GuideLampClosed, leaveChapter5Scene, resolveChapter5HubPassage, restoreChapter5GuideLamp, secureLedgerOfficer, sneakPastChapter5Workshop, transmitChapter5Signal, tryChapter5CulvertGrate, type Chapter5BattleKind, type Chapter5Node, type Chapter5Resources, type Chapter5SaveState } from "../game/chapter5Runtime";
import { canTakeChapter5Shim, isChapter5SignalOfficerOnDeck, takeChapter5Shim } from "../game/chapter5Runtime";
import { rollWithDice } from "./SkillDice";
import { checkSummary } from "../game/dice";
import { hasEquippedRecipe } from "../game/equipmentCrafting";
import { isCompanionConscious } from "../game/companions";
import { CAPTIVE_LANTERN_PANES, CAPTIVE_LANTERN_SIGNALS, CHAPTER_5_CHECKS, CHAPTER_5_SCENE_IDS } from "../story/chapter5";
import { CHAPTER_5_ACTION_NARRATIVE as narrative, chapter5CompanionBeat, getChapter5BrakeNarrative, getChapter5EntryNarrative, getChapter5GuardNarrative } from "../story/chapter5Narrative";
import type { Companion, Player, StatBlock } from "../game/types";
import { acceptOfficerSurrender, areChapter5CaptivesGathered, bypassChapter5Feed, claimChapter5BrackenLoot, collectChapter5Evidence, departChapter5Briarhold, finishChapter5CaseWall, freeChapter5CellCaptive, freeChapter5WorkshopCaptive, hearChapter5Examiner, hearChapter5ReturnTalk, hearChapter5Woodsman, isChapter5CleanupReady, isChapter5WorkshopSecure, openChapter5Cells, packChapter5Supplies, readChapter5CaseWall, resolveChapter5Workshop, restChapter5Party, reuniteChapter5Siblings, seeChapter5Homecoming } from "../game/chapter5Progress";
import { CHAPTER_5_AFTERMATH, getChapter5FullOutcome } from "../story/chapter5Aftermath";
import { getChapter5DisplayParagraphs } from "../story/chapter5Beat";
import { harvestChapter5Silverleaf, isAtChapter5HighTrailCamp, restChapter5HighTrailCamp } from "../game/chapter5Progress";
import { getChapter5Landmark, hasChapter5Visited } from "../story/chapter5Knowledge";
import { getChapter5PaintedLayout } from "../data/chapter5Maps";
import { getChapter5MapNeighbors, moveChapter5OnMap, walkChapter5MapTo } from "../game/chapter5Map";
import { Chapter5PaintedMap } from "./Chapter5PaintedMap";

type Props = {
  state: Chapter5SaveState;
  player: Player;
  companion: Companion;
  stats: StatBlock;
  blocked: boolean;
  showMapMarkers: boolean;
  setShowMapMarkers: (checked: boolean) => void;
  commit: (state: Chapter5SaveState, resources?: Chapter5Resources) => void;
  startBattle: (state: Chapter5SaveState) => void;
  stepAwayFromBattle: () => void;
  openHestaCrafting: () => void;
  openWillowMarket: () => void;
  openSmithy: () => void;
};
const marks = { red: "▲", blue: "●", green: "■", amber: "★" };
const paneColors = { red: "#fb7185", blue: "#7dd3fc", green: "#86efac", amber: "#fcd34d" };

export function Chapter5Spike({ state, player, companion, stats, blocked, commit, startBattle, stepAwayFromBattle, openHestaCrafting, openWillowMarket, openSmithy, showMapMarkers, setShowMapMarkers }: Props) {
  const stateRef = useRef(state);
  stateRef.current = state;
  const sceneRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const openingLocationRef = useRef<HTMLSpanElement>(null);
  const [failedSceneSrc, setFailedSceneSrc] = useState("");
  const [garrickArtFailed, setGarrickArtFailed] = useState(false);
  const [reading, setReading] = useState({ key: "", page: 0 });
  const [showingMap, setShowingMap] = useState(false);
  const artDialog = useRef<HTMLDialogElement>(null);
  const change = (update: (current: Chapter5SaveState) => Chapter5SaveState, resources?: Chapter5Resources) => {
    if (blocked) return;
    const next = update(stateRef.current);
    if (next === stateRef.current) return;
    stateRef.current = next;
    commit(next, resources);
  };
  const close = () => change(s => leaveChapter5Scene(s, companion));
  const changeSignalFloor = (target: "signalLanding" | "lanterns") => change(s => walkChapter5MapTo(s, target, companion));
  const atOfficerApproach = (s: Chapter5SaveState) => s.mapWaypoint === "s02" || s.mapWaypoint === "s04";
  const canInspectStop = (s: Chapter5SaveState) => !s.mapWaypoint || s.mapWaypoint === "l02" || s.mapWaypoint === "l03" ||
    s.mapWaypoint === "r02" && s.node === "crown" ||
    atOfficerApproach(s) && isChapter5SignalOfficerOnDeck(s);
  const inspect = () => change(s => canInspectStop(s) ? {
    ...s, view: s.briarhold.investigatorPending ? "investigator" : s.node,
    ...(s.view === "overlook" || s.node === "overlook" && !s.view ? { shelterObservation: undefined, feedback: "", beatContext: null } : s.briarhold.entry && !s.departed ? { feedback: "", beatContext: null } : {}),
  } : s);
  const edges = getChapter5Edges(state);
  const landmark = (node: Chapter5Node) => getChapter5Landmark(state, node) || CH5_NODES[node];
  const nodes = [...new Set(edges.flat())];
  const move = (dx: number, dy: number) => change((s) => {
    if (getChapter5PaintedLayout(s)) return moveChapter5OnMap(s, dx < 0 ? "left" : dx > 0 ? "right" : dy < 0 ? "up" : "down", companion);
    const current = CH5_NODES[s.node];
    const target = getChapter5Edges(s).flatMap(([a, b]) => a === s.node ? [b] : b === s.node ? [a] : [])
      .find(id => CH5_NODES[id].x === current.x + dx && CH5_NODES[id].y === current.y + dy);
    return target ? walkChapter5MapTo(s, target === "ledger" ? "l00" : target === "workshop" && s.node === "hub" ? "w00" : target, companion) : s;
  });

  const { feedbackParagraphs, sceneContext } = getChapter5DisplayParagraphs(state, companion);
  const paragraphs = [...feedbackParagraphs, ...sceneContext];
  const key = JSON.stringify([state.view, state.node, paragraphs]);
  const paged = !!state.view && !state.pendingBattle && paragraphs.length > 1 && paragraphs.join(" ").length >= 600;
  const page = reading.key === key ? reading.page : 0;
  const finalPage = !paged || page === paragraphs.length - 1;
  function read(index: number) {
    setReading({ key, page: index });
    setShowingMap(false);
  }
  function jump(map: boolean) {
    const target = map ? mapRef.current : sceneRef.current;
    setShowingMap(map);
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "start" });
  }
  useLayoutEffect(() => {
    if (paged && !blocked && !showingMap && key === reading.key) jump(false);
  }, [reading]);
  useEffect(() => {
    if (blocked) return;
    setShowingMap(!state.view || state.view === "opening" && !state.approachStage);
    setReading(previous => previous.key === key ? previous : { key, page: 0 });
    if (state.view === "opening" && !state.approachStage) {
      openingLocationRef.current?.focus({ preventScroll: true });
      openingLocationRef.current?.scrollIntoView({ block: "start" });
      return;
    }
    if (state.view) {
      sceneRef.current?.focus({ preventScroll: true });
      sceneRef.current?.scrollIntoView({ block: "start" });
    } else mapRef.current?.scrollIntoView({ block: "nearest" });
  }, [key, state.view, state.approachStage, state.shelterObservation, blocked, state.feedback, state.goldChannelUncovered, state.briarhold.lanternsRestored, state.brackenAnswered]);
  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (blocked || artDialog.current?.open || event.defaultPrevented) return;
      const target = event.target as HTMLElement;
      if (event.key === "Escape") { event.preventDefault(); close(); return; }
      if (target.matches("input, textarea, select") || target.isContentEditable) return;
      if (paged && !showingMap && (event.key === "ArrowRight" || event.key === "ArrowLeft")) {
        event.preventDefault();
        if (event.key === "ArrowRight" && !finalPage) read(page + 1);
        if (event.key === "ArrowLeft" && page) read(page - 1);
        return;
      }
      if (!canLeaveChapter5Scene(stateRef.current)) return;
      const direction = { ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0] }[event.key];
      if (direction) { event.preventDefault(); move(direction[0], direction[1]); }
      else if (event.key.toLowerCase() === "e" || (event.key === "Enter" && target.tagName !== "BUTTON")) { event.preventDefault(); inspect(); }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  });

  const checkAid = (id: string) => {
    if (["hide", "silent-ambush", "secure-ledger"].includes(id) && companion.id === "tilda" && isCompanionConscious(companion))
      return { name: "Tilda", bonus: 1 };
    if (["hide", "enter-precision", "workshop-sneak-east", "sneak-signal-officer", "hub-wrap"].includes(id) && hasEquippedRecipe(player, "silentweave"))
      return { name: "Silentweave", bonus: 1 };
  };
  const roll = (stat: string, dc: number, id = "") => rollWithDice(stats, stat, dc, checkAid(id), undefined, companion);
  const canSneak = (s: Chapter5SaveState) => !s.signalOfficerEngaged && !s.signalOfficerAlarmStep && !s.checks.signalSneak;
  const prepareBattle = (kind: Chapter5BattleKind, sneak = false) => {
    if (blocked || stateRef.current.pendingBattle) return;
    const s = stateRef.current;
    if (kind === "boss" && (s.view !== "crown" || !s.brackenAnswered || !s.lioSeen || !s.briarhold.innerDoorOpened || s.brackenDefeated)) return;
    if (kind === "officer" && (s.node !== "ledger" || s.ledgerResolved || s.brackenDefeated)) return;
    if (kind === "workshop" && (s.node !== "workshop" || s.workshopResolved || s.brackenDefeated)) return;
    if (kind === "signalOfficer" && (s.node !== "lanterns" || s.view !== "lanterns" || !atOfficerApproach(s) ||
      !isChapter5SignalOfficerOnDeck(s) || s.briarhold.investigatorPending)) return;
    if (kind === "tuskers" && (s.node !== "hollow" || !s.departed || s.returnRoute !== "tusker-hollow" || s.tuskersDefeated)) return;
    if (sneak && (kind !== "signalOfficer" || !canSneak(s))) return;
    const spec = CHAPTER_5_CHECKS.signalSneak;
    const next: Chapter5SaveState = { ...s, pendingBattle: kind, view: null,
      checks: sneak ? { ...s.checks, signalSneak: roll(spec.stat, spec.dc, "sneak-signal-officer") } : s.checks,
      mapWaypoint: kind === "signalOfficer" ? "s04" : kind === "boss" ? "r02" : null,
      briarhold: kind === "boss" || kind === "tuskers" || kind === "signalOfficer" ? s.briarhold : kind === "gate" ? enterBriarhold(s.briarhold, "assault") : { ...s.briarhold, alert: "alerted", guardsDistracted: false },
      bossProfile: kind === "boss" ? getBriarholdBossProfile(s.briarhold) : s.bossProfile };
    stateRef.current = next;
    startBattle(next);
  };
  const respond = (response: "hide" | "silent-ambush") => change((s) => {
    if (!s.briarhold.investigatorPending) return s;
    const spec = response === "hide" ? CHAPTER_5_CHECKS.hide : CHAPTER_5_CHECKS.silentAmbush;
    const check = roll(spec.stat, spec.dc, response);
    return { ...s, checks: { ...s.checks, investigator: check }, view: "lanterns",
      briarhold: resolveInvestigatingGuard(s.briarhold, response, check.success),
      feedback: getChapter5GuardNarrative(response, check) };
  });
  const enter = (spec: typeof CHAPTER_5_CHECKS.receivingPrecision | typeof CHAPTER_5_CHECKS.receivingCharm) => change((s) => {
    if (s.briarhold.entry) return s;
    const route = "receiving-gate";
    const check = roll(spec.stat, spec.dc, spec === CHAPTER_5_CHECKS.receivingPrecision ? "enter-precision" : "enter-heart");
    return { ...s, node: "landing", view: "landing", briarhold: enterBriarhold(s.briarhold, route, check.success),
      checks: { ...s.checks, receiving: check },
      feedback: getChapter5EntryNarrative(route, check) };
  });
  const rescue = () => {
    const s = stateRef.current;
    if (!s.brackenDefeated || s.carriageStage === "rescued") return;
    const check = s.carriageStage === "set-brake" && !s.briarhold.lanternsRestored
      ? s.brakeCheck || roll(CHAPTER_5_CHECKS.unlitBrake.stat, CHAPTER_5_CHECKS.unlitBrake.dc) : s.brakeCheck;
    const result = advanceCarriageRescue(s.carriageStage, true, s.briarhold.lanternsRestored, check?.success);
    const injury = result.injuryRisk ? Math.min(4, Math.max(0, player.hp - 1)) : 0;
    const completed = result.stage === "rescued";
    change((current) => current.carriageStage !== s.carriageStage ? current : {
      ...current, carriageStage: result.stage, brakeCheck: check,
      milestoneAwarded: completed || current.milestoneAwarded,
      feedback: completed ? [narrative.releaseLio, narrative.lioRouteReply, chapter5CompanionBeat(companion, "reunion")].filter(Boolean).join("\n\n") :
        s.carriageStage === "secure-carriage" ? `Lio drives the wooden bar through the wheel. The bar cracks. The cart jolts, yanking him against the cuff. You catch its side and dig your boots into the floor. ${chapter5CompanionBeat(companion, "secure")} Mara runs to her brother.` :
          getChapter5BrakeNarrative(s.briarhold.lanternsRestored, check, injury),
    }, { player: { ...player, hp: player.hp - injury,
      xp: completed && !s.milestoneAwarded ? chapter5MilestoneXp(player) : player.xp } });
  };

  const b = state.briarhold;
  const view = state.view;
  const artKey = getChapter5SceneArtKey(state);
  const sceneArt = artKey ? CHAPTER_5_SCENES[artKey] : null;
  const showSceneArt = sceneArt && failedSceneSrc !== sceneArt.src;
  const acquiredTool = state.feedback === narrative.takeShim || state.feedback === narrative.retrieveShimAfterDiversion
    ? { id: "workshop_shim", name: "Workshop lock shim", icon: "🔧" }
    : state.feedback === narrative.drawerOpened
      ? { id: "inner_door_spare_key", name: "Spare inner-door key", icon: "🗝️" }
      : null;
  const painted = getChapter5PaintedLayout(state);
  const mapNeighbors = getChapter5MapNeighbors(state);
  const locationLabel = view === "opening" ? "The road below Briarhold" : state.mapWaypoint ? painted?.nodes[state.mapWaypoint]?.label : landmark(state.node).label;
  const canLeave = canLeaveChapter5Scene(state);
  const moveDisabled = (direction: "up" | "down" | "left" | "right") => {
    if (blocked || !canLeave) return true;
    if (painted) return !mapNeighbors.some(n => n.direction === direction);
    const [dx, dy] = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[direction];
    return !edges.some(([a, b]) => {
      const target = a === state.node ? b : b === state.node ? a : null;
      return target && CH5_NODES[target].x === CH5_NODES[state.node].x + dx && CH5_NODES[target].y === CH5_NODES[state.node].y + dy;
    });
  };
  const sceneId = view === "opening" ? CHAPTER_5_SCENE_IDS.opening : view === "investigator" ? CHAPTER_5_SCENE_IDS.investigation :
    view === "ledger" ? CHAPTER_5_SCENE_IDS.ledger : view === "workshop" ? CHAPTER_5_SCENE_IDS.workshop :
    view === "signalLanding" ? CHAPTER_5_SCENE_IDS.signalLanding : view === "lanterns" ? CHAPTER_5_SCENE_IDS.lanterns : view === "grille" ? CHAPTER_5_SCENE_IDS.firstLio :
    view === "crown" ? CHAPTER_5_SCENE_IDS.boss : view === "carriage" ? CHAPTER_5_SCENE_IDS.rescue :
    view === "hub" ? CHAPTER_5_SCENE_IDS.hub : view === "landing" ? CHAPTER_5_SCENE_IDS.landing :
    view === "cells" ? CHAPTER_5_SCENE_IDS.captives : view === "gathering" ? CHAPTER_5_SCENE_IDS.reunion :
    view === "square" ? CHAPTER_5_SCENE_IDS.homecoming : view === "watchhouse" ? CHAPTER_5_SCENE_IDS.caseWall :
    view === "overlook" ? CHAPTER_5_SCENE_IDS.overlook : `ch5-${view}`;
  const checks: Record<string, { stat: string; dc: number }> = {
    "open-culvert-grate": CHAPTER_5_CHECKS.culvertGrate,
    "enter-precision": CHAPTER_5_CHECKS.receivingPrecision,
    "enter-heart": CHAPTER_5_CHECKS.receivingCharm,
    "workshop-sneak-east": CHAPTER_5_CHECKS.workshopSneak,
    "sneak-signal-officer": CHAPTER_5_CHECKS.signalSneak,
    "hub-wrap": CHAPTER_5_CHECKS.catchWrapping,
    "secure-ledger": CHAPTER_5_CHECKS.ledgerAmbush,
    "hide": CHAPTER_5_CHECKS.hide,
    "silent-ambush": CHAPTER_5_CHECKS.silentAmbush,
    "bluff-guard-bay": CHAPTER_5_CHECKS.guardBluff,
  };
  if (state.carriageStage === "set-brake" && !b.lanternsRestored && !state.brakeCheck)
    checks["rescue-step"] = CHAPTER_5_CHECKS.unlitBrake;
  const action = (id: string, label: string, effect: () => void, locked = false) => {
    const aid = checkAid(id);
    return <ChoiceButton key={id} choice={{ id: `ch5-${id}`, label, locked: locked || blocked }}
      stats={stats} check={checks[id] && { ...checks[id], aid: aid?.bonus ?? 0, aidName: aid?.name }} onChoose={effect} />;
  };
  const adjacent = (id: Chapter5Node) => edges.some(([a, c]) => a === state.node && c === id || c === state.node && a === id);
  const mapLeft = Math.min(...nodes.map(id => CH5_NODES[id].x)) - .6;
  const mapTop = Math.min(...nodes.map(id => CH5_NODES[id].y)) - .55;
  const mapWidth = Math.max(...nodes.map(id => CH5_NODES[id].x)) - mapLeft + .6;
  const mapHeight = Math.max(...nodes.map(id => CH5_NODES[id].y)) - mapTop + .75;
  const chooseRoute = (node: "detour" | "hollow") => change(s => walkChapter5MapTo(s, node, companion));
  const canReviewRoom = view === "overlook" ? !!(state.feedback || state.shelterObservation) : b.entry && !state.departed && (state.feedback || state.beatContext !== null);
  const movementControls = <div className="mt-3 space-y-2">
    <div className="flex flex-wrap justify-center gap-2" aria-label="Briarhold movement controls">
      <Button aria-label="Move up" disabled={moveDisabled("up")} onClick={() => move(0, -1)}>↑</Button>
      <Button aria-label="Move left" disabled={moveDisabled("left")} onClick={() => move(-1, 0)}>←</Button>
      <Button disabled={blocked || !!view && !canReviewRoom || !canLeave || !canInspectStop(state)} onClick={inspect}>Inspect</Button>
      <Button aria-label="Move right" disabled={moveDisabled("right")} onClick={() => move(1, 0)}>→</Button>
      <Button aria-label="Move down" disabled={moveDisabled("down")} onClick={() => move(0, 1)}>↓</Button>
    </div>
    <p className="text-center text-xs text-white/60">Arrow keys / WASD to walk · E to inspect · M for inventory and equipment</p>
  </div>;

  const feedback = feedbackParagraphs.length > 0 ? <div data-testid="ch5-feedback" role="status" className="space-y-4">
    {acquiredTool && !page ? <ItemIcon item={acquiredTool} /> : null}
    {feedbackParagraphs.map((paragraph, index) => <p key={index} hidden={paged && page !== index}>{paragraph}</p>)}
  </div> : null;
  const closing = view === "watchhouse" && state.caseWallComplete ? getChapter5FullOutcome("closing", companion) : null;
  const review = (id: string, label: string, text: string) =>
    text.split("\n\n").every(paragraph => feedbackParagraphs.includes(paragraph) || sceneContext.includes(paragraph))
      ? null : action(id, label, () => change(s => ({ ...s, feedback: text })));

  const bridgeRecovery = state.node === "eastRoad" && !state.pendingBattle && state.returnRoute === "safe-detour" && !state.silverleafHarvested
    ? action("recover-silverleaf", "Take the Silverleaf Hesta gathered on the high trail", () => change(harvestChapter5Silverleaf)) : null;

  return <div data-testid="chapter5-spike" data-ch5-node={state.node} data-ch5-area={getChapter5AreaName(state)} data-alert={b.alert} className="space-y-4">
    <div className="ch5-switch flex flex-wrap items-center justify-between gap-2 rounded-xl p-3">
      {view && !state.pendingBattle && <div className="flex gap-2">
        <button disabled={blocked} aria-pressed={!showingMap} onClick={() => jump(false)}>Scene</button>
        <button disabled={blocked} aria-pressed={showingMap} onClick={() => jump(true)}>Map</button>
      </div>}

      <span ref={openingLocationRef} tabIndex={view === "opening" ? -1 : undefined} className="font-semibold">{locationLabel}</span>
      {state.departed ? <span className="text-amber-100">{getChapter5AreaName(state)}</span> : <span data-testid="ch5-alert" className={b.alert === "alerted" ? "text-rose-200" : "text-amber-100"}>Alert: {b.alert[0].toUpperCase() + b.alert.slice(1)}</span>}
    </div>
    {state.carriageStage === "rescued" ? <p data-testid="ch5-rescued-party" className="text-sm text-amber-100/80">Together: Mara · Lio{state.clerkFreed ? " · Sella" : ""}{state.porterFreed ? " · Orren" : ""}{state.wardenFreed ? " · Hesta" : ""}</p> : null}
    <div ref={mapRef} tabIndex={-1} className="ch5-route">
      {painted ? <Chapter5PaintedMap state={state} player={player} companion={companion} blocked={blocked} onInspect={inspect}
        showMapMarkers={showMapMarkers} setShowMapMarkers={setShowMapMarkers}
        onChoose={point => change(s => walkChapter5MapTo(s, point, companion))} /> : <div className="relative h-80 rounded-2xl border border-amber-100/15 bg-slate-950 sm:h-72" aria-label="Briarhold paths">
        <svg className="absolute h-full w-full" viewBox={`${mapLeft} ${mapTop} ${mapWidth} ${mapHeight}`} preserveAspectRatio="none" aria-hidden="true">
          {edges.map(([a, c]) => <line key={`${a}-${c}`} x1={CH5_NODES[a].x} y1={CH5_NODES[a].y} x2={CH5_NODES[c].x} y2={CH5_NODES[c].y} stroke="#ac9671" strokeWidth="0.035" />)}
        </svg>
        {nodes.map((id) => <button key={id} data-ch5-map-node={id} title={landmark(id).label} aria-label={`${id === state.node ? "Inspect" : "Move to"} ${landmark(id).label}`}
          aria-current={id === state.node ? "location" : undefined} disabled={blocked || !canLeave || id !== state.node && !adjacent(id)}
          style={{ left: `${(CH5_NODES[id].x - mapLeft) / mapWidth * 100}%`, top: `${(CH5_NODES[id].y - mapTop) / mapHeight * 100}%` }}
          className={`absolute grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-xl border text-xl ${id === state.node ? "border-amber-200 bg-amber-950 ring-2 ring-amber-200/40" : "border-slate-600 bg-slate-900"} disabled:cursor-default`}
          onClick={() => id === state.node ? inspect() : change((s) => walkChapter5MapTo(s, id, companion))}>
          {id === state.node ? "🧑‍🦱" : landmark(id).icon}
          {id === "woodsman" && id !== state.node && state.woodsmanHeard && !garrickArtFailed
            ? <img src={CHAPTER_5_PORTRAITS.garrick.src} alt="" className="pointer-events-none absolute inset-0 h-full w-full rounded-[inherit] object-cover object-top" onError={() => setGarrickArtFailed(true)} />
            : null}
          <span aria-hidden="true" className="absolute top-full mt-1 w-12 text-center text-[10px] leading-3 text-amber-50/80 sm:w-16">{landmark(id).label}</span>
        </button>)}
      </div>}
      {state.node === "square" && state.homecomingSeen
        ? <div className="mt-2 flex flex-wrap gap-2">
          <Button disabled={blocked} onClick={openWillowMarket}>Visit Willow Market</Button>
          <Button disabled={blocked} onClick={openSmithy}>Visit Bramblecross Smithy</Button>
        </div> : null}
      {!view ? movementControls : !state.pendingBattle && <div className="ch5-resume">
        <button disabled={blocked} onClick={() => jump(false)}>Return to scene{paged && " · " + (page + 1) + " / " + paragraphs.length}</button>
      </div>}
    </div>
    {feedback && (!view || state.pendingBattle) ? <div data-testid="ch5-beat" className="rounded-2xl border border-white/15 bg-slate-900 p-4 text-sm leading-7 sm:p-5">{feedback}</div> : null}
    {!view ? bridgeRecovery : null}
    {state.mapWaypoint === "highTrailStoneGap" && !state.silverleafHarvested
      ? action("gather-fern-bank-silverleaf", "Gather Silverleaf at the fern bank", () => change(harvestChapter5Silverleaf)) : null}
    {isAtChapter5HighTrailCamp(state) ? <div className="space-y-2">
      {!state.highTrailRested ? action("rest-high-trail", "Light a small fire and rest", () => change(restChapter5HighTrailCamp)) : null}
      {state.silverleafHarvested ? action("craft-with-hesta", "Craft with Hesta", openHestaCrafting) : null}
    </div> : null}
    {state.pendingBattle && !blocked ? <div className="flex flex-wrap gap-2">
      {action("resume-battle", "Resume the fight", () => startBattle(stateRef.current))}
      {action("step-away-battle", "Step away to prepare", stepAwayFromBattle)}
    </div> : null}
    {view && !state.pendingBattle ? <div ref={sceneRef} tabIndex={-1} role="dialog" aria-label={view === "opening" ? "The same night" : view === "investigator" ? "An investigating guard" : view === "guardPeek" ? "Around the guard-bay bend" : view === "guardChallenge" ? "Challenged at the inner post" : view === "workshopPlan" ? "At the foot of the workshop stair" : view === "workshopCaught" ? "Spotted in the workshop" : landmark(view).label}
      data-scene-id={sceneId} data-testid="ch5-beat" data-reading={paged && !finalPage} className="ch5-reader space-y-4 rounded-2xl border border-white/15 p-4 text-sm leading-7 sm:p-5">
      <div className={showSceneArt ? "ch5-spread" : undefined}>
        {showSceneArt && <button className="ch5-zoom" aria-label="Enlarge scene" onClick={() => artDialog.current?.showModal()}>
        {showSceneArt && artKey === "signal-window" ? (
          <div className="relative mb-4 aspect-[2.7] overflow-hidden rounded-xl border border-white/10">
            <img data-testid="ch5-scene-art" data-art-key={artKey} src={sceneArt.src} alt={sceneArt.alt}
              className="absolute -left-[53%] -top-[9%] w-[169%] max-w-none"
              onError={() => setFailedSceneSrc(sceneArt.src)} />
          </div>
        ) : showSceneArt ? <img data-testid="ch5-scene-art" data-art-key={artKey} src={sceneArt.src} alt={sceneArt.alt}
          className="mb-4 aspect-video w-full rounded-xl border border-white/10 object-cover "
          onError={() => setFailedSceneSrc(sceneArt.src)} /> : null}
        </button>}
        <dialog className="ch5-art-dialog" ref={artDialog} onKeyDown={e => e.stopPropagation()}>
          {showSceneArt && <img src={sceneArt.src} alt={sceneArt.alt} />}
          <button onClick={() => artDialog.current?.close()}>Back to scene</button>
        </dialog>
        <div data-testid="ch5-scene-narrative" aria-live="polite" className="space-y-4">
          {feedback}
          {sceneContext.map((paragraph, index) => <p key={`${view}-${index}`} hidden={paged && index + feedbackParagraphs.length !== page}>{paragraph}</p>)}
        </div>
      </div>
      {paged && <div className="ch5-pagination">
        <button disabled={!page || blocked} onClick={() => read(page - 1)}>‹ Back</button>
        <span>Page {page + 1} of {paragraphs.length}</span>
        {!finalPage && <button disabled={blocked} data-testid="ch5-next" onClick={() => read(page + 1)}>Next ›</button>}
      </div>}
      {finalPage && <>
      {view === "carriage" && state.carriageStage === "free-lio" && state.brakeCheck
        ? <p data-testid="ch5-brake-check-result" className="rounded-xl bg-black/25 px-3 py-2 text-sm text-amber-100/85">
          {checkSummary(state.brakeCheck)}
        </p> : null}
      {view === "hub" && state.hubInterlude ? <>
        {action("hub-wait", state.hubInterlude === "lamp" ? "Hold still behind the pier until the lamp moves on" : "Stay behind the rack while the bearers pass", () => change(s => resolveChapter5HubPassage(s, "wait")))}
        {state.hubInterlude === "load" ? action("hub-cross", "Cross to the wall recess under the noise of the load", () => change(s => resolveChapter5HubPassage(s, "cross"))) : null}
        {state.hubInterlude === "load" ? action("hub-wrap", "Slip across with the bearers and catch the trailing seal-cloth", () => {
          const spec = CHAPTER_5_CHECKS.catchWrapping;
          const check = roll(spec.stat, spec.dc, "hub-wrap");
          change(s => {
            const next = resolveChapter5HubPassage(s, "cross");
            if (next === s) return s;
            return { ...next, feedback: checkSummary(check) + (check.success
              ? " · The iron band rattles just as the cloth comes free. You tuck away one length of Seal-Cloth and join Mara in the wall recess."
              : " · The strip tears away. Mara pulls you into the recess as the last bearer looks round. He keeps walking.") };
          }, check.success ? { player: { ...player, inventory: { ...player.inventory, seal_cloth: (player.inventory.seal_cloth ?? 0) + 1 } } } : {});
        }) : null}
      </> : null}
      {view === "opening" && (!state.approachStage
        ? action("follow-bearings", "Hood the lantern and follow the ridge bearings", () => change(s => ({ ...s, approachStage: "ridge" })))
        : state.approachStage === "ridge" ? <>
          {action("mara-watch", "Ask Mara to watch the lights while you find cover", () => change(s => ({ ...s, approachStage: "mara-watch" })))}
          {action("hero-watch", "Take the watch and let Mara find cover", () => change(s => ({ ...s, approachStage: "hero-watch" })))}
        </> : action("cross-ridge", "Climb silently to the abandoned shelter", () => change(s => ({
          ...s, approachStage: undefined, view: "overlook", feedback: narrative.crossRidge,
        }))))}
      {view === "overlook" ? <>
        {(["wagon", "water"] as const).map(target => {
          const selected = state.shelterObservation === target;
          const label = target === "wagon" ? "Watch the wagon at the gate" : "Trace the water beneath the window";
          return <ChoiceButton key={target} choice={{ id: "ch5-scout-" + target, label: selected ? "✓ " + label : label,
            variant: selected ? "primary" : undefined, locked: blocked }}
            onChoose={() => change(s => ({ ...s, shelterObservation: target, feedback: "", beatContext: null }))} />;
        })}
        {!state.recoveryUsed ? action("recover", "Give the party first aid (restore HP once)", () => change((s) => s.recoveryUsed ? s : ({ ...s, shelterObservation: undefined, recoveryUsed: true, feedback: narrative.recover }),
          { player: { ...player, hp: player.maxHp }, companion: companion.recruited ? { ...companion, hp: companion.maxHp } : companion })) : null}
      </> : null}
      {view === "culvert" ? <>
        {!state.checks.culvert ? action("open-culvert-grate", "Try to lift the culvert grate", () => change(s => {
          if (s.checks.culvert) return s;
          const spec = CHAPTER_5_CHECKS.culvertGrate;
          return tryChapter5CulvertGrate(s, roll(spec.stat, spec.dc));
        })) : null}
        {state.checks.culvert?.success ? action("enter-culvert", "Crawl through the opened grate — Quiet", () => change(enterChapter5Culvert)) : null}</> : null}
      {view === "gate" ? <>
        {action("enter-precision", "Slip behind the wagon", () => enter(CHAPTER_5_CHECKS.receivingPrecision))}
        {action("enter-heart", "Act like authorized workers", () => enter(CHAPTER_5_CHECKS.receivingCharm))}
        {action("assault-gate", "Attack the receiving guards — Alerted", () => prepareBattle("gate"))}
      </> : null}
      {view === "workshopPlan" ? <>
        {action("workshop-cross-to-cover", "Cross one at a time and hide behind the cooling rack", () => change(s => chooseChapter5WorkshopApproach(s, "cover", companion)))}
        {action("fight-workshop", "Confront the workers openly", () => prepareBattle("workshop"))}
        {action("workshop-sneak-east", "Try to sneak past the press and up the east stair", () => change(s => {
          const spec = CHAPTER_5_CHECKS.workshopSneak;
          return sneakPastChapter5Workshop(s, roll(spec.stat, spec.dc, "workshop-sneak-east"));
        }))}
        {action("workshop-back-up", "Back up the service stair", () => change(s => chooseChapter5WorkshopApproach(s, "back")))}
      </> : null}
      {view === "workshopCaught" ? action("fight-workshop", "Confront the sealwright", () => prepareBattle("workshop")) : null}
      {view === "workshop" ? <>
        {!isChapter5WorkshopSecure(state) ? state.carriageStage === "rescued"
          ? action("workshop-surrender", "Secure the sealwright and approach the bench", () => change(s => resolveChapter5Workshop(s, "surrendered"))) : <>
            {state.workshopResolution === null ? action("resolve-workshop", "Quietly warn the laborer from behind the cooling rack", () => change(s => resolveChapter5Workshop(s, "bypassed", companion))) : null}
            {companion.id === "rowan" && isCompanionConscious(companion) && !state.rowanContainmentUsed ? action("contain-dessa", "Help Rowan seize, bind, and gag the supervisor", () => change(s => resolveChapter5Workshop(s, "contained", companion))) : null}
            {!state.workshopResolved ? action("fight-workshop", "Confront the sealwright openly — Alerted", () => prepareBattle("workshop")) : null}
          </> : null}
        {state.porterAtWorkshop && !state.porterFreed && isChapter5WorkshopSecure(state) ? action("free-workshop-porter", "Take the supervisor's key and unlock the laborer's cuff", () => change(freeChapter5WorkshopCaptive)) : null}
        {canTakeChapter5Shim(state) ? action("take-shim", state.workshopResolved ? "Take the lock shim" : "Wait for an opening and retrieve the lock shim", () => change(takeChapter5Shim)) : null}
        {state.workshopResolved && !b.workshopDisabled && companion.id === "moss" && isCompanionConscious(companion) ? action("moss-feed", "Have Moss bypass the machinery feed", () => change(s => bypassChapter5Feed(s, companion))) : null}
        {state.workshopResolved && !b.workshopDisabled ? action("disable-workshop", "Disconnect the feed to disrupt the Briar machinery", () => change((s) => ({ ...s, briarhold: { ...s.briarhold, workshopDisabled: true }, feedback: narrative.disableWorkshop }))) : null}
        {state.workshopResolved && !state.evidence.includes("false-seals") ? action("take-seals", "Wrap the seal patterns and chipped official die", () => change(s => collectChapter5Evidence(s, "false-seals"))) : null}
      </> : null}
      {view === "ledger" ? <>
        {state.mapWaypoint === "l02"
          ? action("approach-writing-desk", "Cross to the writing desk", () => change(s => walkChapter5MapTo(s, "l03", companion)))
          : !state.ledgerResolved ? state.carriageStage === "rescued"
          ? action("officer-surrender", "Secure the officer and reach the desk", () => change(acceptOfficerSurrender)) : <>{state.ledgerOfficerDistracted
          ? action("secure-ledger", "Ambush and bind the officer quietly", () => change((s) => {
            if (!s.ledgerOfficerDistracted || s.ledgerResolved || s.checks.ledgerOfficer) return s;
            const spec = CHAPTER_5_CHECKS.ledgerAmbush;
            return secureLedgerOfficer(s, roll(spec.stat, spec.dc, "secure-ledger"));
          }))
          : action("resolve-ledger", "Rattle the receiving tally to draw the officer away", () => change(distractLedgerOfficer))}
          {action("fight-officer", "Confront the records officer openly — Alerted", () => prepareBattle("officer"))}</> : <>
          {!state.clerkFreed ? action("free-clerk", "Release the clerk's desk cuff", () => change(freeLedgerClerk)) : null}
          {!state.evidence.includes("transfer-ledger") ? action("take-ledger", "Take the original five-prisoner transfer ledger", () => change(s => collectChapter5Evidence(s, "transfer-ledger"))) : null}
          {!state.evidence.includes("genuine-office-instruction") ? action("take-instruction", "Preserve the original office instruction", () => change(s => collectChapter5Evidence(s, "genuine-office-instruction"))) : null}
          {action("read-chart", "Review the fixed signal chart", () => change((s) => ({ ...s, chartRead: true, feedback: narrative.readChart })))}
          {state.chartRead ? <div data-testid="ch5-signal-chart" className="overflow-x-auto rounded-xl bg-black/30 p-3">
            <p className="mb-2 font-semibold">Fixed signal chart · left → center → right</p>
            {CAPTIVE_LANTERN_SIGNALS.map((signal) => <p key={signal.id} className="mb-2"><strong>{signal.label}</strong><br />{signal.panes.map((pane) => `${pane[0].toUpperCase() + pane.slice(1)} ${marks[pane]}`).join(" → ")}</p>)}
          </div> : null}
          {!b.spareKeyFound ? action("open-drawer", "Open the locked drawer", () => change((s) => {
            const next = openBriarholdDrawer(s.briarhold);
            return { ...s, briarhold: next, feedback: next.spareKeyFound ? narrative.drawerOpened : narrative.drawerLocked };
          })) : null}
        </>}
      </> : null}
      {view === "lanterns" ? <>
        {isChapter5SignalOfficerOnDeck(state)
          ? atOfficerApproach(state)
            ? <>
              {canSneak(state) ? action("sneak-signal-officer", "Slip up behind him so he can’t defend or dodge your first strike", () => prepareBattle("signalOfficer", true)) : null}
              {action("fight-signal-officer", "Rush the signal officer before he can call for help", () => prepareBattle("signalOfficer"))}
            </>
            : action("approach-signal-officer", "Approach the signal officer", () => change(s => walkChapter5MapTo(s, "s04", companion)))
          : <>
        <div className="grid grid-cols-3 gap-2" data-testid="ch5-pane-controls">
          {state.panes.map((pane, index) => <label key={index} className="min-w-0 rounded-xl border border-white/15 bg-black/20 p-2 text-center">
            <span className="block font-semibold">{["Left", "Center", "Right"][index]}</span>
            <span className="my-2 block text-4xl" style={{ color: pane ? paneColors[pane] : "#94a3b8" }} aria-hidden="true">{pane ? marks[pane] : "◇"}</span>
            <select aria-label={`${["Left", "Center", "Right"][index]} lantern pane`} value={pane || ""} disabled={blocked}
              className="w-full rounded-lg border border-white/25 bg-slate-950 px-1 py-3 text-sm" onChange={(event) => {
                const value = event.target.value;
                change((s) => { const panes = [...s.panes] as Chapter5SaveState["panes"]; panes[index] = value as typeof pane || null; return { ...s, panes }; });
              }}>
              <option value="">Empty</option>
              {CAPTIVE_LANTERN_PANES.map((p) => <option key={p.id} value={p.id}>{p.label} {marks[p.id]}</option>)}
            </select>
          </label>)}
        </div>
        {action("transmit", "Pull the transmission chain", () => change(transmitChapter5Signal), state.panes.some((pane) => !pane))}
        </>}
        {action("descend-signal-ladder", "Climb down to the guide landing", () => changeSignalFloor("signalLanding"))}
      </> : null}
      {view === "signalLanding" ? <>
        {!state.goldChannelUncovered && !b.lanternsRestored ? action("uncover-gold", "Inspect the bound guide shutter", () => change((s) => ({ ...s, goldChannelUncovered: true, feedback: narrative.uncoverGold }))) : null}
        {state.goldChannelUncovered && !b.lanternsRestored ? <>
          {action("restore-gold", "Clear the briars and light the passages", () => change(s => restoreChapter5GuideLamp(s, companion)))}
          {action("leave-gold-closed", "Leave the shutter closed and keep to the shadows", () => change(leaveChapter5GuideLampClosed))}
        </> : null}
        {action("climb-signal-ladder", "Listen, then climb to the signal deck", () => changeSignalFloor("lanterns"))}
      </> : null}
      {view === "investigator" ? <>
        {action("hide", "Hide behind the ladder well's rail", () => respond("hide"))}
        {action("silent-ambush", "Disarm him silently at the step-off", () => respond("silent-ambush"))}
        {action("fight-investigator", "Fight the investigating guard — Alerted", () => prepareBattle("investigator"))}
      </> : null}
      {view === "guardPeek" ? <>
        {action("back-from-guard-bay", "Draw back behind the corner", close)}
        {action("enter-guard-bay", "Step into view and answer the guards", () => change(enterChapter5GuardChallenge))}
      </> : null}
      {view === "guardChallenge" ? <>
        {b.alert !== "alerted" && !state.checks.guardBluff ? action("bluff-guard-bay", "Say the receiving foreman sent for the inner detail", () => change(s => {
          const spec = CHAPTER_5_CHECKS.guardBluff;
          return bluffChapter5GuardBay(s, roll(spec.stat, spec.dc));
        })) : null}
        {action("fight-door", "Fight the inner detail and take the duty key", () => prepareBattle("door"))}
      </> : null}
      {view === "door" ? <>
        {!b.innerDoorOpened && canOpenBriarholdInnerDoor(b) ? action("unlock-door", "Unlock the inner door with the spare key", () => change((s) => ({ ...s, briarhold: { ...s.briarhold, innerDoorOpened: true }, feedback: narrative.unlockDoor }))) : null}
        {!b.innerDoorOpened && !b.guardsDistracted ? action("fight-door", "Attack the door detail and take its key — Alerted", () => prepareBattle("door")) : null}
      </> : null}
      {view === "grille" ? <>
        {!state.lioSeen ? action("recognize-lio", "Answer Lio silently and continue", () => change((s) => ({ ...s, lioSeen: true, view: null, feedback: narrative.recognizeLio }))) : null}
      </> : null}
      {view === "crown" ? <>
        {!state.brackenDefeated ? state.brackenAnswered
          ? action("fight-bracken", "Refuse and confront Bracken", () => prepareBattle("boss"), !state.lioSeen)
          : action("answer-bracken", "Tell him you've come for Lio and the other captives", () => change(s => ({ ...s, brackenAnswered: true })), !state.lioSeen)
          : null}
        {state.carriageStage === "rescued" && !state.brackenLootClaimed ? action("take-bracken-loot", "Take Bracken's fallen sabre", () => change(claimChapter5BrackenLoot)) : null}
        {state.carriageStage === "rescued" && !state.evidence.includes("examiner-transfer-record") ? action("take-docket", "Take the separate prisoner transfer docket", () => change(s => collectChapter5Evidence(s, "examiner-transfer-record"))) : null}
      </> : null}
      {view === "carriage" ? <>
        {state.carriageStage !== "rescued" ? action("rescue-step", { "secure-carriage": "Save Lio — catch the cart", "set-brake": "Pull the brake", "free-lio": "Open Lio's cuff", rescued: "" }[state.carriageStage], rescue) : <>
          <div className="rounded-xl border border-emerald-200/25 bg-emerald-950/30 p-3"><strong>Lio is rescued.</strong> Follow the carriage passage to the adjoining cells, gather the surviving originals, and bring everyone to the sheltered service court.</div>
          {action("continue-rescue", "Help the other prisoners", close)}
        </>}
      </> : null}
      {view === "cells" ? <>
        {!state.cellsOpened ? action("open-cells", "Lift the shared cell release bar", () => change(openChapter5Cells)) : <>
          {!state.porterAtWorkshop && !state.porterFreed ? action("free-porter", "Help the man out of the nearer cell", () => change(s => freeChapter5CellCaptive(s, "porter"))) : null}
          {!state.wardenFreed ? action("free-warden", "Help the woman out of the farther cell", () => change(s => freeChapter5CellCaptive(s, "warden"))) : null}
        </>}
      </> : null}
      {view === "gathering" ? <>
        <div data-testid="ch5-departure-checklist" className="rounded-xl bg-black/25 p-3">
          <p>{state.postRescueRested ? "✓ Party rested and wounds treated" : "○ Rest and treat the party's wounds before departure"}</p>
          <p>{state.clerkFreed ? "✓ Sella safe" : hasChapter5Visited(state, "ledger") ? "○ Woman at the records desk" : "○ Search the workrooms for captives"} · {state.porterFreed ? "✓ Orren safe" : state.porterAtWorkshop ? hasChapter5Visited(state, "workshop") ? "○ Chained laborer at the press" : "○ Search the workrooms for captives" : hasChapter5Visited(state, "cells") ? "○ Nearer cell prisoner" : "○ Search the side passage"} · {state.wardenFreed ? "✓ Hesta safe" : hasChapter5Visited(state, "cells") ? "○ Farther cell prisoner" : "○ Check every barred doorway"}</p>
          {([["transfer-ledger", state.ledgerResolved ? "Records desk: transfer ledger" : "Search the upper workroom for records"], ["genuine-office-instruction", state.ledgerResolved ? "Records desk: loose instruction sheet" : "Gather the surviving paperwork"], ["false-seals", state.workshopResolved ? "Workshop: seal-making materials" : "Search the lower workroom for evidence"], ["examiner-transfer-record", state.evidence.includes("examiner-transfer-record") ? "Route table: prisoner transfer docket" : "Route table: gather the remaining papers"]] as const).map(([id, label]) => <p key={id}>{state.evidence.includes(id) ? "✓" : "○"} {label}</p>)}
        </div>
        {!state.examinerLeadLearned ? action("hear-examiner", "Ask Lio about the other prisoners", () => change(hearChapter5Examiner), !isChapter5CleanupReady(state)) : null}
        {state.examinerLeadLearned ? review("review-examiner", "Recall Lio's account of Celia Venn", CHAPTER_5_AFTERMATH.examiner) : null}
        {state.examinerLeadLearned && !state.siblingsReunited ? action("reunite-siblings", "Give Mara and Lio time together", () => change(s => reuniteChapter5Siblings(s, companion))) : null}
        {state.siblingsReunited ? review("review-reunion", "Recall the siblings' reunion", getChapter5FullOutcome("reunion", companion)) : null}
        {isChapter5CleanupReady(state) && !state.suppliesClaimed ? action("pack-supplies", "Pack the road stores for everyone", () => change(packChapter5Supplies)) : null}
        {!state.postRescueRested ? action("rest-party", "Rest together and tend everyone's wounds — restore party HP", () => change(restChapter5Party), !areChapter5CaptivesGathered(state)) : null}
        {action("depart", "Leave Briarhold at dawn — take the eastern trails home", () => change(s => departChapter5Briarhold(s, companion)), !state.postRescueRested || !state.siblingsReunited || !state.examinerLeadLearned || !isChapter5CleanupReady(state))}
      </> : null}
      {view === "woodsman" && !state.woodsmanHeard ? action("hear-woodsman", "Rest with the woodsman and ask about the trails", () => change(s => hearChapter5Woodsman(s, companion))) : null}
      {view === "woodsman" && state.woodsmanHeard ? review("review-woodsman", "Recall Garrick's account and trail warning", getChapter5FullOutcome("woodsman", companion)) : null}
      {view === "fork" ? <>
        {action("safe-detour", "Take the longer high-ground trail around the tuskers", () => chooseRoute("detour"))}
        {action("choose-hollow", "Approach the shorter tusker hollow", () => chooseRoute("hollow"))}
      </> : null}
      {view === "hollow" && !state.tuskersDefeated ? action("fight-tuskers", "Clear the crossing — face both territorial tuskers", () => prepareBattle("tuskers")) : null}
      {view === "eastRoad" ? bridgeRecovery : null}
      {view === "eastRoad" && !state.returnConversationHeard ? action("return-talk", "Talk with Lio and Mara at the bridge", () => change(s => hearChapter5ReturnTalk(s, companion))) : null}
      {view === "eastRoad" && state.returnConversationHeard ? review("review-return-talk", "Recall the conversation at the bridge", getChapter5FullOutcome("return-talk", companion)) : null}
      {view === "square" && !state.homecomingSeen ? action("homecoming", "Bring the rescued party into the homecoming", () => change(s => seeChapter5Homecoming(s, companion))) : null}
      {view === "square" && state.homecomingSeen ? review("review-homecoming", "Recall Bramblecross's welcome", getChapter5FullOutcome("homecoming", companion)) : null}
      {view === "square" && state.homecomingSeen
        ? action("head-to-watchhouse", "Head into the watchhouse to debrief", () => change(s => walkChapter5MapTo(s, "watchhouse", companion))) : null}
      {view === "watchhouse" ? <>
        {!state.caseWallEvidenceRead ? action("read-case", "Lay out the originals and hear the witnesses", () => change(readChapter5CaseWall)) : null}
        {state.caseWallEvidenceRead && !state.caseWallComplete ? action("close-chapter", "Stay with Mara and Lio as Enna joins the evidence", () => change(s => finishChapter5CaseWall(s, companion))) : null}
        {state.caseWallEvidenceRead ? review("review-case", "Review the originals and witness accounts", CHAPTER_5_AFTERMATH.caseReading) : null}
        {closing ? review("review-ending", "Recall the closing conversation", closing) : null}
        {state.caseWallComplete ? <p data-testid="ch5-complete" className="rounded-xl bg-emerald-950/40 p-3 font-semibold text-emerald-100">Chapter Five complete · Briarhold Waystation<br />Next lead: Celia Venn and Elowen's hearing in Lanthorne.</p> : null}
      </> : null}
      {canLeave ? movementControls : null}
      </>}
    </div> : null}
  </div>;
}
