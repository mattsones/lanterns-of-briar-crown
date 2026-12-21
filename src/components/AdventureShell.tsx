import { BookOpen, Backpack, Save, SlidersHorizontal } from "lucide-react";
import "./adventure.css";
import { useModalAccessibility } from "./useModalAccessibility";
import { reviewTools } from "../game/reviewTools";
import { useEffect, useState, useRef, type ReactNode } from "react";
import { CompanionPortrait } from "./CompanionPortrait";
import { HeroArtwork } from "./HeroArtwork";
import { Button, Meter, StatBadge } from "./ui";

const PLAYER_MENU_TABS = [
  ["character", "Character"],
  ["quests", "Quests"],
  ["inventory", "Inventory"],
  ["equipment", "Equipment"],
  ["pouch", "Battle Pouch"],
  ["companion", "Companion"],
  ["crafting", "Recipes"],
];

const GLANCE_STATS = [
  "Might", "Guard", "Agility", "Precision",
  "Vitality", "Will", "Wit", "Instinct",
  "Charm", "Heart", "Craft", "Grit",
];

export function useDesktopAdventure() {
  const [desktop, setDesktop] = useState(() => window.matchMedia("(min-width: 64rem)").matches);
  useEffect(() => {
    const query = window.matchMedia("(min-width: 64rem)");
    const update = () => setDesktop(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return desktop;
}

export function AdventureHeader({ area, chapter, progress, controls, slots, openTab }) {
  const [panel, setPanel] = useState("");
  const header = useRef<HTMLElement>(null);
  const toggle = (name: string) => setPanel(previous => previous === name ? "" : name);
  useEffect(() => {
    if (!panel) return;
    function dismiss(e: Event) {
      if (!header.current?.contains(e.target as Node)) setPanel("");
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        header.current?.querySelector<HTMLButtonElement>('[aria-expanded=true]')?.focus();
        setPanel("");
      }
      if (e.key.toLowerCase() === "m") setPanel("");
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [panel]);
  const shortcut = (tab: string) => { setPanel(""); openTab(tab); };
  return <header ref={header} className="travel-header">
    <img src={new URL("../../assets/icons/ui/briar-crown-primary-mark-v01.png", import.meta.url).href} alt="" />
    <div className="travel-brand">
      {progress ? <button aria-expanded={panel === "chapter"} onClick={() => toggle("chapter")}><span>{chapter}</span> ▾</button> : <small>{chapter}</small>}
      {panel === "chapter" && <div className="travel-pop chapter-hint">{progress}</div>}
      <h1>{area}</h1>
    </div>
    <nav aria-label="Adventure shortcuts">
      <button aria-label="Open quest journal" onClick={() => shortcut("quests")}><BookOpen/> Quests</button>
      <button aria-label="Open inventory" onClick={() => shortcut("inventory")}><Backpack/> Inventory</button>
      <div>
        <button aria-expanded={panel === "slots"} onClick={() => toggle("slots")}><Save/> Save &amp; load</button>
        {panel === "slots" && <div className="travel-pop" onClick={() => {
          header.current?.querySelector<HTMLButtonElement>('[aria-expanded=true]')?.focus();
          setPanel("");
        }}>{slots}</div>}
      </div>
      <div>
        <button aria-expanded={panel === "settings"} onClick={() => toggle("settings")}><SlidersHorizontal/> Settings</button>
        {panel === "settings" && <div className="travel-pop">{controls}</div>}
      </div>
    </nav>
  </header>;
}

export function AdventureStatusRail({
  player, ancestryLabel, raceTrait, heroXpTarget, questJournal, companion, derivedStats, openWorkspace, openTab,
}) {
  return (
    <aside className="travel-rail hidden lg:block" aria-label="Adventure status">
      <section>
        <button className="travel-objective" onClick={() => openTab("quests")}>
          <small>Current objective <span className="float-right">↗</span></small>
          <div className="travel-goal"><span className="sr-only">Goal: </span><span>{questJournal.currentMain.title}</span></div>
          <p>{questJournal.currentMain.detail}</p>
        </button>
        <button className="travel-person" onClick={() => openTab("character")} title={raceTrait}>
          <span className="travel-face"><HeroArtwork player={player} variant="token" decorative /></span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <h2 className="truncate">{player.name}</h2>
              <span className="shrink-0 text-amber-200">{player.gold} gold</span>
            </div>
            <p className="mb-1">Level {player.level} · {ancestryLabel}</p>
            <Meter value={player.hp} max={player.maxHp} label="HP" />
            <Meter value={heroXpTarget ? Math.min(player.xp, heroXpTarget) : player.xp}
              max={heroXpTarget || player.xp || 1} label={heroXpTarget ? "XP" : "Max-level XP"} colorClass="bg-sky-400" />
          </div>
        </button>
        <hr />
        <button className="travel-person" onClick={() => openTab("companion")}>
          {companion.recruited ? <>
            <CompanionPortrait companion={companion} className="h-14 w-14 rounded-full" />
            <div className="min-w-0 flex-1">
              <h3>{companion.name}</h3>
              <p>Level {companion.level} · {companion.role}</p>
              <Meter value={companion.hp} max={companion.maxHp} label="HP" />
            </div>
          </> : <p>No active companion</p>}
        </button>
        <hr />
        <div>
          <div className="mb-2 flex items-center justify-between">
            <small>Attributes</small>
            <button className="text-xs text-amber-200" onClick={() => openTab("character")}>Character <span aria-hidden="true">›</span></button>
          </div>
          <div className="travel-stats relative grid grid-cols-3 gap-1">
            {GLANCE_STATS.map(stat => <StatBadge key={stat} label={stat} value={derivedStats[stat]} />)}
          </div>
        </div>
        <button data-testid="open-adventure-menu" aria-label="Open Adventure Menu" className="travel-menu" onClick={openWorkspace}>
          Adventure Menu <kbd>M</kbd>
        </button>
      </section>
    </aside>
  );
}

export function MobileAdventureBar({ player, objective, openWorkspace }) {
  const hpPercent = Math.max(0, Math.min(100, (player.hp / Math.max(1, player.maxHp)) * 100));

  return (
    <div className="mobile-adventure-bar lg:hidden" aria-label="Adventure status and menu">
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-3 text-xs">
          <span className="truncate font-semibold">{player.name} · Lv {player.level}</span>
          <span className="shrink-0 text-emerald-200">{player.hp}/{player.maxHp} HP</span>
        </div>
        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-emerald-400" style={{ width: `${hpPercent}%` }} />
        </div>
        <div className="mt-1 truncate text-[11px] text-white/60">{objective}</div>
      </div>
      <Button data-testid="open-adventure-menu-mobile" className="shrink-0 bg-amber-300/15" onClick={openWorkspace}>
        Menu
      </Button>
    </div>
  );
}

export function AdventureWorkspace({
  player,
  open,
  tab,
  setTab,
  close,
  companion,
  children,
}: {
  player: {name:string;hp:number;maxHp:number;gold:number;level:number};
  open: boolean;
  tab: string;
  setTab: (tab: string) => void;
  close: () => void;
  companion: any;
  children: ReactNode;
}) {
  const drawerRef = useModalAccessibility(close, open);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="adventure-workspace-backdrop" onMouseDown={close}>
      <div
        ref={drawerRef}
        data-testid="adventure-workspace"
        role="dialog"
        aria-modal="true"
        aria-labelledby="adventure-workspace-title"
        tabIndex={-1}
        className={tab==="companion"?"adventure-workspace ally-open":tab==="inventory"?"adventure-workspace pack-open":"adventure-workspace"}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="adventure-workspace-header">
          <div className="min-w-0">
            <h2 id="adventure-workspace-title" className="text-2xl font-semibold">{tab==="companion"?"Companion":tab==="inventory"?"Inventory":"Adventure Menu"}</h2>
            <div className="mt-1 truncate text-xs text-white/55">
              {tab==="companion" ? "Adventure Menu" : tab==="inventory" ? player.name+" · Level "+player.level+" · "+player.hp+"/"+player.maxHp+" HP · "+player.gold+" gold" : companion.recruited
                ? `${companion.name} · ${companion.role} · HP ${companion.hp}/${companion.maxHp}`
                : "No active companion"}
            </div>
          </div>
          <Button aria-label="Close Adventure Menu" onClick={close}>Close</Button>
        </header>

        <nav aria-label="Adventure menus" className="adventure-workspace-tabs">
          {PLAYER_MENU_TABS.map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              aria-current={tab === id ? "page" : undefined}
              className={tab === id ? "is-active" : ""}
            >
              {label}
            </button>
          ))}
          {reviewTools ? (
            <details className="adventure-workspace-more" open={tab === "dev"}>
              <summary>More</summary>
              <button
                type="button"
                onClick={() => setTab("dev")}
                aria-current={tab === "dev" ? "page" : undefined}
              >
                Dev Tools
              </button>
            </details>
          ) : null}
        </nav>

        <div className="adventure-workspace-content">{children}</div>
      </div>
    </div>
  );
}

export function CharacterWorkspace({
  player,
  ancestryLabel,
  raceTrait,
  heroXpTarget,
  questJournal,
  derivedStats,
  statOrder,
}) {
  return (
    <div className="grid gap-4 xl:grid-cols-[15rem_minmax(0,1fr)]">
      <div className="rounded-3xl border border-white/10 bg-black/20 p-4 text-center">
        <HeroArtwork player={player} variant="portrait" className="mx-auto h-64 w-full max-w-52" />
        <div className="mt-3 text-2xl font-semibold">{player.name}</div>
        <div className="text-sm text-white/60">Level {player.level} · {ancestryLabel}</div>
        <div className="mt-1 text-sm text-emerald-300">{raceTrait}</div>
        <div className="mt-3 text-xs text-white/45">Checkpoint: {player.checkpointLabel}</div>
      </div>

      <div className="space-y-4">
        <section className="rounded-3xl border border-white/10 bg-white/5 p-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Meter value={player.hp} max={player.maxHp} label="HP" />
            <Meter
              value={heroXpTarget ? Math.min(player.xp, heroXpTarget) : player.xp}
              max={heroXpTarget || player.xp || 1}
              label={heroXpTarget ? "XP to next level" : "Max-level XP"}
              colorClass="bg-sky-400"
            />
          </div>
          <div className="mt-4 text-sm text-yellow-300">Gold: {player.gold}</div>
        </section>

        <section className="rounded-3xl border border-emerald-200/15 bg-emerald-400/10 p-4">
          <div className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-200/70">Current objective</div>
          <div className="mt-1 text-lg font-semibold">{questJournal.currentMain.title}</div>
          <div className="mt-1 text-sm leading-6 text-white/70">{questJournal.currentMain.detail}</div>
        </section>

        <section>
          <h3 className="mb-3 text-lg font-semibold">Full character stats</h3>
          <div className="relative grid grid-cols-3 gap-2 sm:grid-cols-4">
            {statOrder.map((stat) => (
              <StatBadge
                key={stat}
                label={stat}
                value={derivedStats[stat]}
                bonus={Math.max(0, (derivedStats[stat] || 0) - (player.baseStats[stat] || 0))}
              />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
