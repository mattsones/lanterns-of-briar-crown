import { Swords, Shield, Sparkles } from "lucide-react";
import "./companion.css";
import { COMPANION_OPTIONS } from "../data/companions";
import { MAPS } from "../data/maps";
import {
  getCompanionAbilityCards,
  getCompanionCommandHint,

} from "../game/companions";
import { getCompanionXpTarget } from "../game/progression";
import { Button, Meter } from "./ui";
import { CompanionPortrait } from "./CompanionPortrait";
import { CompanionTrainingPanel } from "./CompanionTrainingPanel";

export { InventoryTab } from "./InventoryTab";

export function CompanionTab({ companion, setCompanion, flags, canSpecialize, onSpecialize }) {
  const xpTarget = getCompanionXpTarget(companion.id, companion.level);
  if (!companion.recruited || !COMPANION_OPTIONS[companion.id]) return (
    <section className="ally-empty">
      <h3>Who will walk with you?</h3>
      <p>Talk to the travelers at the inn in Bramblecross. You can invite one to join you.</p>
      <div className="ally-layout">
        {Object.values(COMPANION_OPTIONS).map(o => (
          <CompanionPortrait key={o.id} companion={o} className="ally-portrait">
            <small>{o.role}</small><h3>{o.name}</h3><p>{o.description}</p>
          </CompanionPortrait>
        ))}
      </div>
    </section>
  );
  const icons = { Attack: Swords, Defend: Shield, Support: Sparkles };
  return (
    <div className="ally-layout">
      <CompanionPortrait companion={companion} className="ally-portrait">
        <small>{companion.role} • Lv {companion.level}</small>
        <h3>{companion.name}</h3>
        <p>{COMPANION_OPTIONS[companion.id].description}</p>
        <Meter label="Health" value={companion.hp} max={companion.maxHp} colorClass="bg-emerald-300" />
        <p className="ally-xp">Companion XP: {companion.xp}{xpTarget ? " / " + xpTarget : " · Maximum level"}</p>
        <div className="h-2 overflow-hidden rounded-full bg-black/40">
          <div className="h-full bg-sky-400" style={{width: (xpTarget ? companion.xp / xpTarget * 100 : 100) + "%"}} />
        </div>
      </CompanionPortrait>
      <section className="ally-panel" role="group" aria-label="Companion battle order">
        <h3>Battle orders</h3>
        {getCompanionAbilityCards(companion).map(a => {
          const active = a.command === companion.command;
          const Icon = icons[a.commandLabel];
          return (
            <button key={a.command} className="ally-order" aria-pressed={active}
              data-testid={active ? "companion-command-preview" : undefined}
              onClick={() => setCompanion(c => ({...c, command:a.command}))}>
              <span><Icon aria-hidden="true" /></span>
              <div>
                <small>{a.commandLabel}{active && " · Active"}</small>
                <strong>{a.name}</strong><p>{a.description}</p>
              </div>
            </button>
          );
        })}
        <p>{companion.hp > 0 ? "You can change orders during your turn in battle without spending an action." : getCompanionCommandHint(companion)}</p>
      </section>
      <CompanionTrainingPanel key={companion.id + companion.level} companion={companion} canSpecialize={canSpecialize} onSpecialize={onSpecialize} />
    </div>
  );
}
export function DevTab({
  qaResults,
  runQaChecks,
  giveSupplies,
  heal,
  reset,
  startTestBattle,
  jump,
  player,
  position,
  region,
  companion,
  mapDebug,
  setMapDebug,
}) {
  return (
    <div className="mt-3 space-y-4">
      <div className="rounded-3xl border border-amber-300/20 bg-amber-400/10 p-4 text-sm text-white/80">
        Prototype-only tools for faster testing.
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
          <div className="mb-3 text-sm font-semibold">Smoke Tests</div>
          <Button onClick={runQaChecks}>Run QA Checks</Button>
          <div className="mt-3 grid gap-2">
            {qaResults.length ? (
              qaResults.map((r, i) => (
                <div
                  key={`${r.label}-${i}`}
                  className={`rounded-2xl border px-3 py-2 text-sm ${r.ok ? "border-emerald-300/20 bg-emerald-400/10" : "border-rose-300/30 bg-rose-400/10"}`}
                >
                  <div className="font-medium">
                    {r.ok ? "✓" : "⚠"} {r.label}
                  </div>
                  <div className="mt-1 text-xs text-white/65">{r.detail}</div>
                </div>
              ))
            ) : (
              <div className="rounded-2xl border border-white/10 bg-black/20 p-3 text-sm text-white/65">
                No QA checks run yet.
              </div>
            )}
          </div>
        </div>
        <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
          <div className="mb-3 text-sm font-semibold">Test Shortcuts</div>
          <div className="grid gap-2 sm:grid-cols-2">
            <Button onClick={giveSupplies}>Give Supplies</Button>
            <Button onClick={heal}>Heal Party</Button>
            <Button onClick={reset}>Reset Fights</Button>
            <Button onClick={startTestBattle}>Start 3-Enemy Battle</Button>
            <Button
              onClick={() => setMapDebug((value) => !value)}
              className={mapDebug ? "bg-sky-500/30" : ""}
            >
              {mapDebug ? "Hide Map Debug" : "Show Map Debug"}
            </Button>
          </div>
          <div className="mt-4 text-xs uppercase tracking-wide text-white/50">
            Jump to region
          </div>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {Object.entries(MAPS).map(([id, map]) => (
              <Button key={id} onClick={() => jump(id)}>
                {map.name}
              </Button>
            ))}
          </div>
        </div>
      </div>
      <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
        <div className="grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl bg-black/20 p-3">
            Region: {MAPS[region].name}
          </div>
          <div className="rounded-2xl bg-black/20 p-3">
            Position: {position.x}, {position.y}
          </div>
          <div className="rounded-2xl bg-black/20 p-3">Gold: {player.gold}</div>
          <div className="rounded-2xl bg-black/20 p-3">
            Companion: {companion.recruited ? companion.name : "None"}
          </div>
        </div>
      </div>
    </div>
  );
}
