import { useEffect, useRef, useState, type ChangeEvent, type CSSProperties } from "react";
import { Download, Upload } from "lucide-react";
import { RACES } from "../data/character";
import { MAPS } from "../data/maps";
import { getChapter5PaintedLayout } from "../data/chapter5Maps";
import { getChapter5AreaName } from "../game/chapter5Runtime";
import { reviewTools } from "../game/reviewTools";
import { formatSaveTimestamp, parseCheckpointPayload } from "../game/save";
import type { SavePayload, SaveSlot } from "../game/types";
import "./savedAdventures.css";

const crest = new URL("../../assets/icons/ui/briar-crown-primary-mark-v01.png", import.meta.url).href;
const fallback = new URL("../../assets/scenes/westroot-arrival-scene-v01.webp", import.meta.url).href;

function describe(payload: SavePayload) {
  const { player, companion, chapter5, region } = payload;
  const late = chapter5?.started ? chapter5 : null;
  const layout = late && getChapter5PaintedLayout(late);
  const name = late ? layout?.name || getChapter5AreaName(late) : MAPS[region]?.name || region;
  const art = layout?.background || MAPS[region]?.backgroundImage || fallback;
  const race = RACES.find(r => r.id === player.raceId)?.name || player.raceId;
  const ally = companion?.recruited ? companion.name.split(" ")[0] : "Solo";
  return { name, art, chapter: late ? 5 : payload.chapterId || 1, party: [player.name, race, "Lv " + player.level, ally].join(" · ") };
}

type Props = {
  mode: "save" | "load";
  slots: SaveSlot[];
  current?: SavePayload | null;
  close: () => void;
  save: (id: number, name: string) => void;
  load: (id: number) => void;
  loadCheckpoint: () => void;
  exportToDisk?: () => void;
  importFromDisk: (event: ChangeEvent<HTMLInputElement>) => Promise<string | void>;
  loadChapter2PlaytestSave: () => void;
  loadChapter2CompleteSave: () => void;
  loadChapter3CompleteSave: () => void;
};

export function SaveModal(props: Props) {
  const { current, slots, close } = props;
  const [mode, setMode] = useState(props.mode);
  const [selected, select] = useState<SaveSlot | null>(null);
  const [error, setError] = useState("");
  const [checkpoint, setCheckpoint] = useState(() => parseCheckpointPayload());
  const root = useRef<HTMLDialogElement>(null);
  const confirm = useRef<HTMLDialogElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const saving = mode === "save";
  const active = current && describe(current);
  const last = checkpoint && describe(checkpoint);
  const saved = selected?.payload && describe(selected.payload);
  const checkpointSelected = selected?.id === 0;

  useEffect(() => {
    const dialog = root.current!;
    const opener = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.showModal();
    return () => {
      dialog.close();
      document.body.style.overflow = overflow;
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);

  function open(slot: SaveSlot) {
    setError("");
    select(slot);
    confirm.current!.showModal();
  }

  function accept() {
    if (!selected) return;
    if (!saving) return checkpointSelected ? props.loadCheckpoint() : props.load(selected.id);
    const input = confirm.current!.querySelector("input")!;
    try {
      props.save(selected.id, input.value);
    } catch {
      setError("Couldn’t write this slot. Check the available browser storage or save to disk.");
    }
  }

  return <dialog ref={root} aria-label="Saved adventures" className="save-window"
    style={{ "--banner": "url(" + (active?.art || last?.art || fallback) + ")" } as CSSProperties}
    onCancel={event => { if (event.target === root.current) close(); }}>
    <header>
      <img src={crest} alt="" />
      <div><small>Lanterns of Briar Crown</small><h1>Saved adventures</h1></div>
      <div className="row end">
        {active && <div className="tabs">
          <button aria-pressed={!saving} onClick={() => setMode("load")}>Load</button>
          <button aria-pressed={saving} onClick={() => setMode("save")}>Save</button>
        </div>}
        <button onClick={close}>Close</button>
      </div>
    </header>
    <section className="saves">
      <div className="between">
        <div className="save-context">
          <small>{saving ? "Saving now" : "Latest checkpoint"}</small>
          <b>{saving && active ? active.name + " · " + active.party : last ? last.name + " · " + last.party : "No checkpoint yet"}</b>
        </div>
        <div className="tools">
          {saving ? <button onClick={() => {
            try { props.exportToDisk?.(); setCheckpoint(parseCheckpointPayload()); setError("Disk save exported."); }
            catch { setError("Couldn’t export this save."); }
          }}><Download/> Save to disk</button> : <>
            <button onClick={() => file.current!.click()}><Upload/> Load from disk</button>
            <input hidden ref={file} type="file" accept="application/json,.json" onChange={async e => {
              const message = await props.importFromDisk(e);
              if (message) setError(message);
            }}/>
            <button disabled={!checkpoint} onClick={() => open({ id: 0, payload: checkpoint, updatedAt: null, name: "Latest checkpoint" })}>Load checkpoint</button>
          </>}
          {reviewTools && !saving && <details>
            <summary>Playtest</summary>
            <div>
              <button onClick={props.loadChapter2PlaytestSave}>Begin Chapter 2 Playtest</button>
              <button onClick={props.loadChapter2CompleteSave}>Begin Chapter 3 Playtest</button>
              <button onClick={props.loadChapter3CompleteSave}>Begin Chapter 4 Playtest</button>
            </div>
          </details>}
        </div>
      </div>
      <div className="slots">
        {slots.map(slot => {
          const info = slot.payload && describe(slot.payload);
          const number = String(slot.id).padStart(2,"0");
          return <button key={slot.id} data-save-slot={slot.id} onClick={() => open(slot)}
            disabled={!saving && !info} className={"slot" + (info ? "" : " empty")}>
            {info ? <>
              <span className="thumb" style={{backgroundImage:"url("+info.art+")"}}><span>Ch. {info.chapter}</span></span>
              <span className="summary">
                <span className="slot-name">{number} · {slot.name || "Unnamed save"}</span>
                <span className="party-line">{info.party}</span>
                <span className="time">{info.name} · {formatSaveTimestamp(slot.updatedAt)}</span>
              </span>
              <span className="go">{saving ? "Overwrite" : "Load"} ›</span>
            </> : <>
              <span className="thumb">{number}</span><span className="summary">Empty slot</span>
              {saving && <span className="go">Save here +</span>}
            </>}
          </button>;
        })}
      </div>
      {error && !selected && <p role="status">{error}</p>}
    </section>
    <dialog ref={confirm} aria-labelledby="slot-heading" onClose={() => select(null)}>
      {selected && <form key={selected.id} onSubmit={event => {event.preventDefault(); accept();}}>
        <small>{checkpointSelected ? "Checkpoint" : "Slot " + selected.id}</small>
        <h2 id="slot-heading">{saving ? saved ? "Replace this adventure?" : "Name this adventure" : "Continue from here?"}</h2>
        {saved && <>
          <img src={saved.art} alt="" />
          <h3>{selected.name || "Unnamed save"}</h3>
          <p>{saved.party}<br/>Chapter {saved.chapter} · {saved.name}{selected.updatedAt && " · " + formatSaveTimestamp(selected.updatedAt)}</p>
        </>}
        {saving && active ? <>
          <label>Save name<input autoFocus placeholder="Save name" maxLength={80}
            defaultValue={selected.name || current!.player.name + " • " + active.name} onFocus={e => e.target.select()} /></label>
          <p>{active.party} · {active.name}</p>
        </> : active && <p>Loading replaces your unsaved progress.</p>}
        {error && <p role="alert">{error}</p>}
        <div className="actions">
          <button type="button" onClick={() => confirm.current!.close()}>Cancel</button>
          <button className="primary" data-testid="slot-confirm" type="submit">
            {saving ? saved ? "Overwrite slot " + selected.id : "Save adventure" : "Load adventure"}
          </button>
        </div>
      </form>}
    </dialog>
  </dialog>;
}
