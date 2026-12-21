import { useRef, useState, useLayoutEffect, type ReactNode } from "react";
import "./storyReader.css";

// Keep authored exchanges together. Other long scenes break only between paragraphs.
export function storyPages(text: string, breaks?: number[]) {
  if (typeof text !== "string" || (!breaks && text.length < 600)) return [];
  const paragraphs = text.split(/\n\s*\n/);
  const pages: string[] = [];
  let page = "";
  paragraphs.forEach((paragraph, i) => {
    if (page && (breaks ? breaks.includes(i) : page.length + paragraph.length > 470)) {
      pages.push(page);
      page = "";
    }
    page += (page ? "\n\n" : "") + paragraph;
  });
  if (page) pages.push(page);
  return pages;
}

type Props = { pages:string[]; name:string; image:{src:string;alt?:string;id?:string};
  choices:ReactNode; sceneId?:string; modalRef:React.RefObject<HTMLDivElement | null> };

export function StoryReader({pages,name,image,choices,sceneId,modalRef}:Props) {
  const [index,setIndex] = useState(0);
  const [expanded,setExpanded] = useState(false);
  const copy = useRef<HTMLDivElement>(null);
  const art = useRef<HTMLButtonElement>(null);
  const last = index === pages.length - 1;
  useLayoutEffect(() => {
    copy.current?.scrollTo(0,0);
    copy.current?.focus({preventScroll:true});
  },[index]);
  return <div className="story-reader" style={{"--painting":"url("+image.src+")"} as React.CSSProperties}>
    <div ref={modalRef} role="dialog" aria-modal="true" aria-labelledby="dialogue-title"
      tabIndex={-1} data-scene-id={sceneId} data-testid={sceneId ? "dialogue-scene-"+sceneId : undefined}
      data-content-layout="paged" onKeyDown={event=>{
        if(expanded) {
          if(event.key==="Escape"){
            event.stopPropagation();
            event.preventDefault();
            setExpanded(false);
            art.current?.focus();
          }
          return;
        }
        if(event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
        if(event.key==="ArrowRight" && !last){ event.preventDefault(); setIndex(index+1); }
        if(event.key==="ArrowLeft" && index){ event.preventDefault(); setIndex(index-1); }
      }}>
      <button type="button" ref={art} className="story-painting" aria-expanded={expanded}
        data-art-key={image.id} onClick={()=>setExpanded(!expanded)}>
        <img data-testid="dialogue-scene-image" src={image.src} alt={image.alt || ""}/>
        <span>{expanded ? "Close painting" : "⤢  View painting"}</span>
      </button>
      <section hidden={expanded}>
        <h2 id="dialogue-title">{name}</h2>
        <div ref={copy} tabIndex={0} data-testid="dialogue-scroll-region" aria-live="polite">
          <div data-testid="dialogue-copy">{pages[index]}</div>
        </div>
        <footer>
          <button disabled={!index} onClick={()=>setIndex(index-1)}>Back</button>
          <span>{index+1} / {pages.length}</span>
          {last ? choices : <button data-testid="story-next" onClick={()=>setIndex(index+1)}>Next</button>}
        </footer>
      </section>
    </div>
  </div>;
}
