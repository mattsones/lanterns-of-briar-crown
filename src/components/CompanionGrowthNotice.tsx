import { claspLessonArt } from "../data/claspLessonArt";
import { useEffect, useState } from "react";
import { getCompanionXpTarget } from "../game/progression";
import type { Companion } from "../game/types";
import { CompanionPortrait } from "./CompanionPortrait";
import { CLASP_LESSONS } from "../game/companionTraining";

export function ClaspLessonNotice({ companion, onDone, hidden }: { companion: Companion; hidden: boolean; onDone: () => void }) {
  useEffect(() => {
    const timer = window.setTimeout(onDone, 7000);
    return () => window.clearTimeout(timer);
  }, [companion, onDone]);
  const [failed,setFailed] = useState(false);
  const art = claspLessonArt[companion.id];
  const lesson = CLASP_LESSONS[companion.id];
  if (hidden || !lesson) return null;
  return (
    <div role="status" data-testid="clasp-lesson" className="pointer-events-none fixed inset-x-3 top-3 z-[90] mx-auto flex max-w-lg items-center gap-3 rounded-2xl border border-amber-300/40 bg-slate-950/95 p-3 shadow-xl">
      {art && !failed ? <img src={art.src} alt={art.alt} className="w-2/5 shrink-0 rounded-xl object-contain" onError={()=>setFailed(true)}/> : <CompanionPortrait companion={companion} className="h-14 w-14" />}
      <div>
        <div className="text-sm font-semibold text-amber-100">Learned {lesson.name}</div>
        <div className="text-xs text-white/85">{lesson.line}</div>
      </div>
    </div>
  );
}

export function CompanionGrowthNotice({ companion, onDone }: {
  companion: Companion;
  onDone: () => void;
}) {
  const { id, level, levelUpFrom, xp } = companion;
  useEffect(() => {
    if (!levelUpFrom) return;
    const timer = window.setTimeout(onDone, 5000);
    return () => window.clearTimeout(timer);
  }, [id, level, levelUpFrom, onDone]);

  if (!levelUpFrom) return null;
  const target = getCompanionXpTarget(id, level);
  const detail = companion.specializationPending ? "Choose a specialization in the Companion menu"
    : levelUpFrom < 2 ? "+2 maximum HP"
    : level === 3 ? "Rest together to learn a cloak clasp recipe"
    : target ? `${xp} / ${target} XP toward level ${level + 1}` : "Maximum level reached";
  return (
    <div role="status" aria-atomic="true" data-testid="companion-growth-notice"
      className="pointer-events-none fixed inset-x-3 top-3 z-40 mx-auto flex w-fit max-w-[calc(100%-1.5rem)] items-center gap-3 rounded-2xl border border-amber-300/40 bg-slate-950/95 p-3 shadow-xl sm:left-auto sm:right-5 sm:top-5">
      <div aria-hidden="true"><CompanionPortrait companion={companion} className="h-12 w-12" /></div>
      <div>
        <div className="text-sm font-semibold text-amber-100">{companion.name} reached level {level}</div>
        <div className="text-xs text-white/80">{detail}</div>
      </div>
    </div>
  );
}
