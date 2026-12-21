import { useEffect, useRef, useState } from "react";

type Cue = "hearth" | "road" | "roots" | "thorns" | "bramblecross" | "briarhold" | null;
type Moment = "growth" | "treasure" | "victory" | null;

export function sceneMusic(region: string, chapter5: {
  started: boolean; view: string; departed: boolean; returnedToBramblecross: boolean;
}, fighting: boolean): Cue {
  if (fighting) return "thorns";
  if (chapter5.started) {
    if (chapter5.view === "carriage") return null;
    if (chapter5.returnedToBramblecross) return "bramblecross";
    return chapter5.departed ? "road" : "briarhold";
  }
  if (region === "hearthhollow") return "hearth";
  if (region === "bramblecross") return "bramblecross";
  if (["lanternRoad", "westrootTrail", "rootwaterBridge", "relayApproach"].includes(region)) return "road";
  return "roots";
}

function preference(key: string) {
  try { return localStorage.getItem("briar.audio." + key) === "on"; }
  catch { return false; }
}

function remember(key: string, enabled: boolean) {
  try { localStorage.setItem("briar.audio." + key, enabled ? "on" : "off"); }
  catch { /* Private browsing can restrict storage. */ }
}

export function useSoundtrack(cue: Cue, moment: Moment) {
  const [music, setMusic] = useState(() => preference("music"));
  const [effects, setEffects] = useState(() => preference("effects"));
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(!document.hidden);
  const context = useRef<AudioContext | null>(null);
  const tracks = useRef(new Map<string, HTMLAudioElement>());
  const previous = useRef(moment);

  function unlock() {
    setReady(true);
    if (effects && window.AudioContext) {
      context.current ??= new AudioContext();
      void context.current.resume().catch(() => {});
    }
  }

  useEffect(() => {
    const visibility = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", visibility);
    const bank = tracks.current;
    return () => {
      document.removeEventListener("visibilitychange", visibility);
      bank.forEach(track => track.pause());
      void context.current?.close();
      context.current = null;
    };
  }, []);

  useEffect(() => {
    if (!music && !effects) return;
    window.addEventListener("click", unlock);
    window.addEventListener("keydown", unlock);
    return () => {
      window.removeEventListener("click", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, [effects, music]);

  useEffect(() => {
    const bank = tracks.current;
    if (!visible || !ready || !music) {
      bank.forEach(track => { track.pause(); track.volume = 0; });
      return;
    }
    let active = true;
    if (cue) {
      if (!bank.has(cue)) {
        const track = new Audio("./music/" + cue + ".mp3");
        track.volume = 0;
        track.loop = true;
        bank.set(cue, track);
      }
      const track = bank.get(cue)!;
      void track.play().catch(() => { if (active) setReady(false); });
    }
    const timer = window.setInterval(() => {
      let moving = false;
      bank.forEach((track, key) => {
        const target = key === cue ? .32 : 0;
        const delta = target - track.volume;
        if (Math.abs(delta) <= .012) {
          track.volume = target;
          if (!target) track.pause();
        } else {
          track.volume += Math.sign(delta) * .012;
          moving = true;
        }
      });
      if (!moving) window.clearInterval(timer);
    }, 40);
    return () => { active = false; window.clearInterval(timer); };
  }, [cue, ready, visible, music]);

  function chime(notes: number[]) {
    const ctx = context.current;
    if (!ctx) return;
    notes.forEach((pitch, i) => {
      const tone = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = ctx.currentTime + i * .11;
      tone.frequency.value = 440 * 2 ** ((pitch - 69) / 12);
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(.052, t + .012);
      gain.gain.exponentialRampToValueAtTime(.0001, t + .68);
      tone.connect(gain).connect(ctx.destination);
      tone.start(t);
      tone.stop(t + .7);
    });
  }

  useEffect(() => {
    const changed = previous.current !== moment;
    previous.current = moment;
    if (changed && moment && visible && effects && ready)
      chime({ growth: [62, 69, 74, 78], treasure: [81, 86], victory: [66, 69, 74] }[moment]);
  }, [moment, visible, effects, ready]);

  return {
    music, effects,
    toggleMusic() {
      setReady(true);
      remember("music", !music);
      setMusic(!music);
    },
    toggleEffects() {
      if (!effects && window.AudioContext) {
        context.current ??= new AudioContext();
        void context.current.resume().catch(() => {});
        chime([74, 81]);
      } else if (effects) {
        void context.current?.close();
        context.current = null;
      }
      setReady(true);
      remember("effects", !effects);
      setEffects(!effects);
    },
  };
}
