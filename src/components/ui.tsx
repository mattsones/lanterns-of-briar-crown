import { fieldAssistance } from "../game/fieldAssistance";
import type { Companion } from "../game/types";
import { createContext, useContext } from "react";
import { successPercent } from "../game/dice";
import { attributeHelp } from "../game/attributes";
import { useEffect, useState, useId, type ButtonHTMLAttributes, type ReactNode } from "react";
import { getItemArtwork } from "../data/itemArtwork";

export function Button({ children, className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={`storybook-button rounded-2xl border border-white/10 bg-white/10 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function MapMarkerToggle({ checked, onChange }: { checked: boolean; onChange: (checked: boolean) => void }) {
  return <label className="flex w-fit cursor-pointer items-center gap-2 text-xs text-amber-50/75">
    <input type="checkbox" checked={checked} onChange={event => onChange(event.target.checked)} />
    Show map markers
  </label>;
}

export function Panel({ title, children, right }: { title: ReactNode; children: ReactNode; right?: ReactNode }) {
  return (
    <section className="story-panel rounded-3xl border border-white/10 bg-slate-900/80 p-4 shadow-2xl backdrop-blur">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="text-lg font-semibold text-white">{title}</h3>
        {right}
      </div>
      {children}
    </section>
  );
}

export function Meter({
  value,
  max,
  label,
  colorClass = "bg-emerald-400",
}: {
  value: number;
  max: number;
  label: ReactNode;
  colorClass?: string;
}) {
  const pct = Math.max(0, Math.min(100, ((value || 0) / Math.max(1, max || 1)) * 100));
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs text-white/70">
        <span>{label}</span>
        <span>
          {value}/{max}
        </span>
      </div>
      <div className="h-3 rounded-full bg-white/10">
        <div className={`h-3 rounded-full ${colorClass}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function StatBadge({ label, value, bonus = 0 }: { label: ReactNode; value: ReactNode; bonus?: number }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const help = attributeHelp[String(label)];
  return (
    <div className="min-w-0">
      <button type="button" className="w-full rounded-xl border border-white/10 bg-black/20 px-1 py-1 text-center text-xs hover:bg-white/10"
        onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)} onBlur={() => setOpen(false)}
        onClick={() => setOpen(true)} aria-describedby={open ? id : undefined}
        onKeyDown={e => { if (e.key === "Escape" && open) { e.stopPropagation(); setOpen(false); } }}>
        <span className="block text-[11px] text-white/75">{label}</span>
        <span className="font-semibold text-white">{value}
          {bonus > 0 ? <span className="ml-1 text-emerald-300">+{bonus}</span> : null}
        </span>
      </button>
      {open && help && <span id={id} role="tooltip" className="pointer-events-none absolute bottom-full inset-x-0 z-30 mb-1 rounded-xl border border-white/20 bg-slate-950 p-2 text-xs text-white shadow-xl">{help}</span>}
    </div>
  );
}

const itemIconSizes = {
  xs: "h-7 w-7 text-base",
  sm: "h-9 w-9 text-lg",
  md: "h-12 w-12 text-2xl",
  lg: "h-16 w-16 text-3xl",
};

export function ItemIcon({
  item,
  size = "md",
  className = "",
}: {
  item?: { id?: string; icon?: ReactNode; name?: string } | null;
  size?: keyof typeof itemIconSizes;
  className?: string;
}) {
  const artwork = getItemArtwork(item?.id);
  const label = item?.name || "Item";
  const [artFailed, setArtFailed] = useState(false);

  useEffect(() => {
    setArtFailed(false);
  }, [item?.id]);

  const showArtwork = !!artwork && !artFailed;

  return (
    <span
      aria-label={label}
      title={label}
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-amber-200/20 bg-slate-950/70 text-white shadow-inner ${itemIconSizes[size]} ${className}`}
    >
      {!showArtwork ? <span>{item?.icon || "?"}</span> : null}
      {showArtwork ? (
        <img
          src={artwork.src}
          alt={artwork.alt}
          className="absolute inset-0 h-full w-full object-contain p-1"
          onError={(event) => {
            event.currentTarget.style.display = "none";
            setArtFailed(true);
          }}
        />
      ) : null}
    </span>
  );
}

export const CheckCompanion = createContext<Companion | null>(null);

export function CheckHint({ stat, dc, bonus, aid = 0, aidName = "Tilda" }) {
  const helper = fieldAssistance(useContext(CheckCompanion),stat,aid ? {name:aidName} : undefined);
  return <span className="mt-1 block text-xs text-amber-100">
    {stat} +{bonus}{aid ? " · " + aidName + " +" + aid : ""} · 2d6{helper && " + "+helper+"’s d4, keep best two"} vs {dc} · {successPercent(bonus + aid, dc, !!helper)}%
    <span className="block text-white/75">{attributeHelp[stat]}</span>
  </span>;
}

export function ChoiceButton({ choice, onChoose, stats = undefined, check = undefined }) {
  const match = choice.requirement?.match?.(/^(\w+) Check DC (\d+)$/);
  const preview = check ?? (match && stats ? { stat: match[1], dc: Number(match[2]) } : null);
  const hintId = useId();
  const isQuiet = choice.variant === "quiet";
  const isPrimary = choice.variant === "primary";
  return (
    <button
      aria-label={preview ? choice.label : undefined}
      aria-describedby={preview ? hintId : undefined}
      data-choice-id={choice.id}
      data-testid={choice.id ? `dialogue-choice-${choice.id}` : undefined}
      disabled={choice.locked}
      onClick={() => !choice.locked && onChoose(choice)}
      className={`min-h-12 w-full rounded-2xl border px-3 py-3 text-left text-sm transition ${
        choice.locked
          ? "border-slate-700 bg-slate-800/80 text-slate-400"
          : isQuiet
            ? "border-white/5 bg-white/[0.04] text-white/75 hover:bg-white/10 hover:text-white"
            : isPrimary
              ? "border-emerald-300/60 bg-emerald-400/20 text-emerald-50 shadow-[0_0_0_1px_rgba(110,231,183,0.08)] hover:bg-emerald-400/30"
              : "border-white/10 bg-white/10 text-white hover:bg-white/20"
      }`}
    >
      <div className="font-medium">{choice.label}</div>
      {preview ? <span id={hintId}><CheckHint {...preview} bonus={stats[preview.stat]}/></span> : choice.requirement ? <div className="mt-1 text-xs opacity-80">{choice.requirement}</div> : null}
    </button>
  );
}
