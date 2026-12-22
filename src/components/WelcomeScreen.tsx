import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { BookOpen, ChevronRight, FolderOpen, Footprints, SlidersHorizontal } from "lucide-react";
import "./welcome.css";

export function StartSettings({children}:{children:ReactNode}) {
  const [open,setOpen] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  useEffect(()=>{
    if (!open) return;
    function outside(event:Event) {
      if (!host.current?.contains(event.target as Node)) setOpen(false);
    }
    function escape(event:KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      trigger.current?.focus();
    }
    document.addEventListener("pointerdown",outside);
    document.addEventListener("focusin",outside);
    document.addEventListener("keydown",escape);
    return ()=>{
      document.removeEventListener("pointerdown",outside);
      document.removeEventListener("focusin",outside);
      document.removeEventListener("keydown",escape);
    };
  },[open]);
  return <div className="start-settings" ref={host}>
    <button ref={trigger} aria-expanded={open} aria-controls={open?id:undefined} onClick={()=>setOpen(!open)}>
      <SlidersHorizontal size={18}/> Settings
    </button>
    {open && <div id={id} role="group" aria-label="Settings" className="start-options">{children}</div>}
  </div>;
}

type WelcomeProps = {
  onNew:()=>void;
  onLoad:()=>void;
  onResume?:()=>void;
  controls:ReactNode;
  children?:ReactNode;
};

export function WelcomeScreen({onNew,onLoad,onResume,controls,children}:WelcomeProps) {
  return <main className="welcome">
    <StartSettings>{controls}</StartSettings>
    <div className="welcome-book">
      <div className="welcome-sign">
        <img src={new URL("../../assets/icons/ui/lantern-v01.png",import.meta.url).href} alt=""/>
      </div>
      <h1>Lanterns <i>of</i> <span>Briar Crown</span></h1>
      <p>Every road begins at somebody’s front door.</p>
      <nav aria-label="Adventures">
        {onResume && <button onClick={onResume}><Footprints/> Continue Checkpoint <ChevronRight/></button>}
        <button onClick={onNew}><BookOpen/> New Adventure <ChevronRight/></button>
        <button onClick={onLoad}><FolderOpen/> Load Save Slot <ChevronRight/></button>
      </nav>
      {children && <div className="flex flex-wrap justify-center gap-2 mt-4">{children}</div>}
    </div>
  </main>;
}
