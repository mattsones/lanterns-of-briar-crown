import { useId, useState } from "react";
import { CH5_CART_ART, CH5_COURT_HATCH, getChapter5MapPosition, getChapter5PaintedLayout, isChapter5CourtPassageOpen, isChapter5MapWaypoint, type Chapter5MapPoint } from "../data/chapter5Maps";
import { CHAPTER_5_PORTRAITS as portraits } from "../data/chapter5Art";
import { getItemArtwork } from "../data/itemArtwork";
import { getDialoguePortrait } from "../data/portraits";
import { getBriarholdBossProfile, getBriarholdInnerPostGuards } from "../game/chapter5";
import { getChapter5MapNeighbors, walkChapter5MapTo } from "../game/chapter5Map";
import { isCompanionConscious } from "../game/companions";
import { canLeaveChapter5Scene, CH5_NODES, type Chapter5SaveState } from "../game/chapter5Runtime";
import type { Companion, Player } from "../game/types";
import { getChapter5Landmark } from "../story/chapter5Knowledge";
import { HeroArtwork } from "./HeroArtwork";
import { MapMarkerToggle } from "./ui";

function Actor({ id, at, name, icon, portrait, artwork, size = .7 }: {
  id: string; at: number[]; name: string; icon: string; portrait?: string; artwork?: { src: string }; size?: number;
}) {
  const clip = useId();
  const art = artwork || (portrait && getDialoguePortrait(portrait));
  return <svg data-ch5-actor={id} x={at[0] - size / 2} y={at[1] - size / 2} width={size} height={size} viewBox="0 0 40 40">
    <title>{name}</title><defs><clipPath id={clip}><circle cx="20" cy="20" r="18" /></clipPath></defs>
    <circle cx="20" cy="20" r="19" fill="#18252b" stroke="#c4b48c" strokeWidth="2" />
    <text x="20" y="28" textAnchor="middle" fontSize="24">{icon}</text>
    {art ? <image href={art.src} width="40" height="40" preserveAspectRatio="xMidYMin slice" clipPath={`url(#${clip})`} onError={e => { e.currentTarget.style.display = "none"; }} /> : null}
  </svg>;
}

function ApproachStates({ state }: { state: Chapter5SaveState }) {
  const grate = !state.checks.culvert ? "closed" : state.checks.culvert.success ? "open" : "wedged";
  return <>
    <g data-testid="ch5-culvert-grate" data-state={grate} transform={`translate(29.25 28.2) rotate(${grate === "open" ? -72 : grate === "wedged" ? 16 : 0})`}>
      <rect x="-.19" y="-.78" width=".38" height="1.56" fill="#182124" stroke="#9eaa9e" strokeWidth=".07" />
      {[-.48, 0, .48].map(y => <path key={y} d={`M-.18 ${y}h.36`} stroke="#b4bdae" strokeWidth=".08" />)}
    </g>
    <Actor id="receiving-guard-west" at={[28.1, 16.35]} name="Receiving guard" artwork={portraits.localGuard} icon="🛡️" />
    <Actor id="receiving-guard-east" at={[28.2, 18.0]} name="Receiving guard" artwork={portraits.localGuard} icon="🛡️" />
  </>;
}

function HubStates({ state }: { state: Chapter5SaveState }) {
  const guards = getBriarholdInnerPostGuards(state.briarhold, state.brackenDefeated);
  const { src, point: [x, y], width, height } = CH5_COURT_HATCH;
  return <>
    <image data-testid="ch5-court-hatch" href={src} x={x - width / 2} y={y - height / 2} width={width} height={height} />
    {guards > 0 ? <Actor id="inner-post-guard-one" at={[42.3, 17.65]} name="Inner-post guard" artwork={portraits.localGuard} icon="🛡️" size={.48} /> : null}
    {guards > 1 ? <Actor id="inner-post-guard-two" at={[42.45, 18.35]} name="Inner-post guard" artwork={portraits.localGuard} icon="🛡️" size={.48} /> : null}
    {state.hubInterlude === "lamp" ? <Actor id="hub-searching-lamp" at={[35.3, 16.65]} name="Searching lamp" icon="🏮" size={.48} /> : null}
    {state.hubInterlude === "load" ? <g data-ch5-actor="hub-timber-load"><title>Yardhands carrying a timber case</title><rect x="34.2" y="16.7" width="1.8" height=".42" rx=".08" fill="#776044" stroke="#bba37b" strokeWidth=".06" /></g> : null}
    {state.clerkFreed && state.carriageStage === "rescued" ? <Actor id="court-clerk" at={[25.5, 21.75]} name="Sella in the court" artwork={portraits.sella} icon="🧑" size={.48} /> : null}
    {state.porterFreed && state.carriageStage === "rescued" ? <Actor id="court-porter" at={[26.5, 21.75]} name="Orren in the court" artwork={portraits.orren} icon="🧑" size={.48} /> : null}
    {state.wardenFreed && state.carriageStage === "rescued" ? <Actor id="court-warden" at={[27.5, 21.75]} name="Hesta in the court" artwork={portraits.hesta} icon="🧑" size={.48} /> : null}
  </>;
}

const escapePassageArt = new URL("../../assets/maps/briarhold-escape-passage-v01.webp", import.meta.url).href;

function RescueStates({ state, companion, painted }: { state: Chapter5SaveState; companion: Companion; painted: boolean }) {
  const [sabreLoaded, setSabreLoaded] = useState(false);
  const defeated = state.brackenDefeated;
  const freed = state.carriageStage === "rescued";
  const cartStage = !defeated ? "parked" : state.carriageStage === "secure-carriage" ? "released" : state.carriageStage === "set-brake" ? "caught" : freed ? "freed" : "braked";
  const cartY = !defeated ? 19.1 : cartStage === "released" ? 19.9 : 20.2;
  const guards = defeated ? 0 : (state.bossProfile || getBriarholdBossProfile(state.briarhold)).enemyIds.filter(id => id === "thornseal_guard").length;
  const inRoom = state.node !== "grille" || ["r02", "r03", "r04", "r05", "r06", "escapeDoor"].includes(state.mapWaypoint);
  const sabreArt = getItemArtwork("brackens_sabre");
  return <>
    {painted ? <image href={escapePassageArt} x={59.6855} y={17.0234} width={2.3145} height={2.4805} preserveAspectRatio="none" /> : null}
    <g data-testid="ch5-cart" data-state={cartStage} transform={`translate(54.8 ${cartY})`}>
      <rect x="-.55" y="-.5" width="1.1" height="1" rx=".06" fill="#67492c" stroke="#b99c69" strokeWidth=".06" />
      <image href={CH5_CART_ART} x="-.7" y="-.6" width="1.4" height="1.2" onError={e => { e.currentTarget.style.display = "none"; }} />
      <path d="M.45 -.25h.25m-.12 0v.32" fill="none" stroke="#9caca4" strokeWidth=".07" />
      {state.briarhold.lanternsRestored ? <path data-testid="ch5-brake-rod" d="M.48 .25L.66 0L.2 -.2" fill="none" stroke="#f5d48c" strokeWidth=".075" /> : null}
      <g data-testid="ch5-cuff" data-state={freed ? "open" : "closed"}>
        <path d="M-.13 -.12h.25l.1 -.12" fill="none" stroke="#e0c797" strokeWidth=".06" />
        {freed ? <path d="M.3 -.29a.13 .13 0 1 0 .06 .2" fill="none" stroke="#e0c797" strokeWidth=".055" /> : <circle cx=".3" cy="-.25" r=".13" fill="none" stroke="#e0c797" strokeWidth=".055" />}
      </g>
    </g>
    {!freed ? <Actor id="lio" at={[54.8, cartY - .06]} name="Lio, cuffed to the cart" artwork={portraits.lio} icon="🧑" size={.6} /> : null}
    {!defeated ? <>
      <Actor id="bracken" at={[53.5, 15]} name="Officer at the route table" artwork={portraits.bracken} icon="⚔️" size={.8} />
      <Actor id="sentry" at={[52.9, 17]} name="Root-and-timber construct" artwork={portraits.sentry} icon="🪵" size={.85} />
      {guards > 0 ? <Actor id="guard-west" at={[48.6, 15.3]} name="Room guard" artwork={portraits.eliteGuard} icon="🛡️" /> : null}
      {guards > 1 ? <Actor id="guard-east" at={[56.5, 14.7]} name="Room guard" artwork={portraits.eliteGuard} icon="🛡️" /> : null}
    </> : <g data-ch5-actor="fallen-sentry" transform="translate(49.5 17.1) rotate(-22)"><title>Fallen Sentry</title><path d="M-.7 -.2L.7 .2M-.5 .28L.5 -.28M-.3 -.35L-.4 .35" stroke="#8f8059" strokeWidth=".23" strokeLinecap="round" /></g>}
    {!freed && inRoom ? <>
      <Actor id="mara" at={defeated ? [54, 18.9] : [46.6, 18.3]} name="Mara" portrait="Mara Brindle" icon="🧑" />
      {isCompanionConscious(companion) ? <Actor id="companion" at={defeated ? [56, 20.2] : [54.4, 17.4]} name={companion.name} portrait={companion.name} icon={companion.icon || "🛡️"} /> : null}
    </> : null}
    <g data-testid="ch5-escape-door" data-state={defeated ? "closed-after-flight" : "closed"}><path d="M59.55 17.45v1.65" stroke="#6f5334" strokeWidth=".22" /><path d="M59.42 17.65v1.2" stroke="#bd9c65" strokeWidth=".05" /></g>
    {freed && !state.brackenLootClaimed ? <g data-testid="ch5-fallen-sabre" transform="translate(51.85 16.2) rotate(35)">
      <title>Bracken's fallen sabre</title>
      {!sabreLoaded ? <path d="M0 -.4v.65m-.16 -.03h.32m-.16 0v.25" fill="none" stroke="#f4d99d" strokeWidth=".085" /> : null}
      {sabreArt ? <image href={sabreArt.src} x="-.48" y="-.48" width=".96" height=".96"
        onLoad={() => setSabreLoaded(true)}
        onError={e => { e.currentTarget.style.display = "none"; setSabreLoaded(false); }} /> : null}
    </g> : null}
    <g data-testid="ch5-cell-bars" data-state={state.cellsOpened ? "open" : "closed"}>
      {[56.5, 58.95].map(x => <g key={x} transform={`translate(${x} 23.04) rotate(${state.cellsOpened ? -82 : 0})`}>
        <path d="M0 0h2.15" stroke="#9caa9e" strokeWidth=".08" />
        {[.2, .6, 1, 1.4, 1.8, 2.1].map(v => <path key={v} d={`M${v} -.13v.26`} stroke="#9caa9e" strokeWidth=".06" />)}
      </g>)}
    </g>
    {!state.wardenFreed ? <Actor id="far-cell-prisoner" at={[60.1, 24.15]} name="Far-cell prisoner" artwork={portraits.hesta} icon="🧑" size={.75} /> : null}
    {!state.porterAtWorkshop && !state.porterFreed ? <Actor id="near-cell-prisoner" at={[57.5, 24.15]} name="Near-cell prisoner" artwork={portraits.orren} icon="🧑" size={.75} /> : state.porterAtWorkshop && !state.suppliesClaimed ? <rect data-testid="ch5-cell-bundle" x="57.1" y="23.85" width=".8" height=".6" rx=".14" fill="#8b7a51" stroke="#b6a97d" strokeWidth=".06" /> : null}
  </>;
}

function RecordsStates({ state }: { state: Chapter5SaveState }) {
  return <>
    <Actor id="records-officer"
      at={state.ledgerResolved ? [36.26, 7.8] : state.ledgerOfficerDistracted ? [36.15, 8.25] : [37.62, 7.72]}
      name={state.ledgerResolved ? "Secured officer" : "Records officer"} artwork={portraits.officer} icon={state.ledgerResolved ? "🪢" : "🛡️"} size={.53} />
    {!state.clerkFreed ? <Actor id="records-clerk" at={[40.7, 8.4]} name="Clerk at the writing desk" artwork={portraits.sella} icon="🪶" size={.53} />
      : state.carriageStage !== "rescued" ? <Actor id="records-clerk" at={[35.61, 11.32]} name="Sella in cover" artwork={portraits.sella} icon="🪶" size={.4} /> : null}
  </>;
}

function WorkshopStates({ state }: { state: Chapter5SaveState }) {
  const diverted = state.workshopResolved && state.workshopResolution === "bypassed";
  const secured = state.workshopResolved && !diverted;
  return <>
    {state.workshopResolution !== "fought" ? <Actor id="workshop-supervisor"
      at={diverted ? [33.2, 31.1] : secured ? [31.19, 28.91] : [31.46, 26.61]}
      name={secured ? "Secured supervisor" : "Workshop supervisor"} artwork={portraits.dessa} icon={secured ? "🪢" : "🔨"} size={.53} /> : null}
    {state.porterAtWorkshop && !state.porterFreed ? <Actor id="workshop-porter"
      at={diverted ? [31.3, 31] : [31.52, 27.48]}
      name={diverted ? "Laborer at the wash trough" : "Laborer at the press"} artwork={portraits.orren} icon="🧑" size={.53} />
      : state.porterAtWorkshop && state.carriageStage !== "rescued" ? <Actor id="workshop-porter" at={[34.19, 29.97]} name="Orren in cover" artwork={portraits.orren} icon="🧑" size={.4} /> : null}
  </>;
}

export function Chapter5PaintedMap({ state, player, companion, blocked, onChoose, onInspect, showMapMarkers, setShowMapMarkers }: {
  state: Chapter5SaveState; player: Player; companion: Companion; blocked: boolean;
  onChoose: (point: Chapter5MapPoint) => void; onInspect: () => void;
  showMapMarkers: boolean; setShowMapMarkers: (checked: boolean) => void;
}) {
  const layout = getChapter5PaintedLayout(state)!;
  const [failedSrc, setFailedSrc] = useState("");
  const src = layout.openBackground && state.briarhold.lanternsRestored ? layout.openBackground : layout.background;
  const fallback = failedSrc === src;
  const current = getChapter5MapPosition(state);
  const here = layout.nodes[current]!;
  const opening = state.view === "opening" && layout.id === "briarholdApproach";
  const heroPoint = opening ? [5.2, 20.5] : here.point;
  const [left, top, width, height] = layout.bounds;
  const place = (p: readonly number[]) => ({ left: `${(p[0] - left) / width * 100}%`, top: `${(p[1] - top) / height * 100}%` });
  const label = (id: Chapter5MapPoint) => layout.nodes[id]?.label || (getChapter5Landmark(state, id as keyof typeof CH5_NODES) || CH5_NODES[id])?.label;
  const neighbors = getChapter5MapNeighbors(state);
  const locked = blocked || !canLeaveChapter5Scene(state);
  const canChoose = (id: Chapter5MapPoint) => !locked && (isChapter5MapWaypoint(id) ? neighbors.some(n => n.id === id) : id === current || walkChapter5MapTo(state, id, companion) !== state);
  return <div className="space-y-2">
    <div data-testid="ch5-painted-map" data-map-id={layout.id} data-map-position={opening ? "opening" : current} data-map-art={fallback ? "fallback" : "painted"}
      data-guide-light={state.briarhold.lanternsRestored ? "open" : "closed"} aria-label={layout.name || (layout.id === "briarholdApproach" ? "Briarhold approach" : layout.id === "briarholdHub" ? "Briarhold main floor" : layout.id === "briarholdLedger" ? "Briarhold upper workroom" : layout.id === "briarholdWorkshop" ? "Briarhold lower workroom" : layout.id === "briarholdSignalLanding" ? "Briarhold signal tower landing" : layout.id === "briarholdSignalDeck" ? "Briarhold signal deck" : "Briarhold rescue room")}
      className="ch5-painted-frame" style={{ aspectRatio: layout.aspectRatio }}>
      {!fallback ? <img data-testid="ch5-map-background" className="ch5-map-background" src={src} alt="" draggable={false} onError={() => setFailedSrc(src)} /> : null}
      <svg className="ch5-map-overlays" viewBox={layout.bounds.join(" ")} aria-hidden="true">
        {layout.id === "briarholdApproach" ? <ApproachStates state={state} /> : layout.id === "briarholdHub" ? <HubStates state={state} /> : layout.id === "briarholdLedger" ? <RecordsStates state={state} /> : layout.id === "briarholdWorkshop" ? <WorkshopStates state={state} /> : layout.id === "briarholdCrownTable" ? <RescueStates state={state} companion={companion} painted={!fallback} /> : layout.id === "briarholdSignalDeck" && !state.brackenDefeated && !state.signalOfficerDefeated ? <Actor id="signal-officer" at={[4.7, 4.3]} name="Signal officer at the yard window" artwork={portraits.signalOfficer} icon="🛡️" size={.48} /> : null}
        {fallback ? <g data-testid="ch5-map-paths" fill="none" stroke="#eed6a4" strokeOpacity=".65" strokeWidth=".045">
          {layout.edges.map(edge => {
            const from = layout.nodes[edge.from]!.point;
            const to = layout.nodes[edge.to]!.point;
            const points = [from, ...(edge.via || []), to];
            return <polyline key={`${edge.from}-${edge.to}`} points={points.map(point => point.join(",")).join(" ")} />;
          })}
        </g> : null}
      </svg>
      {showMapMarkers && Object.entries(layout.nodes).filter(([id, node]) => !node.portal &&
        (id !== "gathering" || state.carriageStage === "rescued") &&
        (id !== "courtHatch" || isChapter5CourtPassageOpen(state))).map(([rawId, node]) => {
        const id = rawId as Chapter5MapPoint;
        const waypoint = isChapter5MapWaypoint(id);
        const available = canChoose(id);
        return <button key={id} type="button" data-ch5-map-node={id} title={label(id)}
          aria-label={`${id === current ? "Inspect" : "Move to"} ${label(id)}`} aria-current={id === current ? "location" : undefined}
          disabled={!available} className={`ch5-map-stop${waypoint ? " ch5-map-stop--waypoint" : ""}${available ? " is-available" : ""}`}
          style={place(node.point)} onClick={() => id === current && !waypoint ? onInspect() : onChoose(id)}>
          <span className="map-marker-dot" aria-hidden="true" />
        </button>;
      })}
      <div data-testid="ch5-hero-token" className="map-hero-token ch5-hero-token" style={place(heroPoint)} aria-label={`${player.name || "Hero"} at ${opening ? "the road below Briarhold" : label(current)}`}>
        <HeroArtwork player={player} variant="token" decorative />
      </div>
    </div>
    {layout.id === "briarholdHub" && state.briarhold.innerDoorOpened ? <button type="button" data-ch5-map-node="grille" title={label("grille")} disabled={!canChoose("grille")} className="ch5-map-exit" onClick={() => onChoose("grille")}>→ Through the inner door</button> : null}
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 text-xs text-amber-50/75">
      <span data-testid="ch5-map-location">{opening ? "The road below Briarhold" : label(current)}</span>
      <MapMarkerToggle checked={showMapMarkers} onChange={setShowMapMarkers} />
    </div>
    {layout.id === "briarholdLedger" || layout.id === "briarholdWorkshop" ? <button type="button" data-ch5-map-node="hub" disabled={!canChoose("hub")} className="ch5-map-exit" onClick={() => onChoose("hub")}>{layout.id === "briarholdLedger" ? "↓" : "↑"} Return to the hub</button> : null}
    {layout.id === "briarholdWorkshop" ? <button type="button" data-ch5-map-node="signalLanding" title={label("signalLanding")} disabled={!canChoose("signalLanding")} className="ch5-map-exit" onClick={() => onChoose("signalLanding")}>→ Up the east stair</button> : null}
    {layout.id === "briarholdHub" ? <button type="button" data-ch5-map-node="signalLanding" title={label("signalLanding")} disabled={!canChoose("signalLanding")} className="ch5-map-exit" onClick={() => onChoose("signalLanding")}>↓ Up the guard stair</button> : null}
    {layout.id === "briarholdSignalLanding" || layout.id === "briarholdSignalDeck" ? <div className="flex flex-wrap gap-2">
      {(layout.id === "briarholdSignalLanding"
        ? [["workshop", "← Down to the workshop"], ["door", "↑ Down to the inner post"], ["lanterns", "→ Climb the ladder"]] as const
        : [["signalLanding", "↓ Descend the ladder"]] as const).map(([destination, text]) =>
        <button key={destination} type="button" data-ch5-map-node={destination} disabled={!canChoose(destination)} className="ch5-map-exit" onClick={() => onChoose(destination)}>{text}</button>)}
    </div> : null}
    {layout.id === "briarholdCrownTable" ? <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-amber-100/75">
      <button type="button" data-ch5-map-node="door" disabled={!canChoose("door")} className="ch5-map-exit" onClick={() => onChoose("door")}>← Return to the inner post</button>
      <span>{state.briarhold.lanternsRestored ? "Amber guide light" : "Guide shutter closed"} · {state.carriageStage === "rescued" ? "Lio is free" : "Lio is cuffed to the cart"}</span>
    </div> : null}
    {layout.id === "rainrootWest" || layout.id === "rainrootEast" || layout.id === "rainrootHighTrail" ? <div className="flex flex-wrap gap-2">
      {Object.entries(layout.nodes).filter(([, node]) => node.portal).map(([rawId, node]) => {
        const id = rawId as Chapter5MapPoint;
        return <button key={id} type="button" data-ch5-map-node={id} title={label(id)} disabled={!canChoose(id)}
          className="ch5-map-exit" onClick={() => onChoose(id)}>{node.label}</button>;
      })}
    </div> : null}
  </div>;
}
