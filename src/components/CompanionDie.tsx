import "./companionDie.css";

// Uneven brush edges and tapered ends cut to fit a triangular face.
const paintedMarks = [
  "M3 11Q8 7 11 2L14 1L16 3L15 11L15.4 23L20 24L19 27L6 28L5 25L10 23L11 9L6 14Z",
  "M2 8Q6 0 14 2Q22 3 19 12C18 16 11 20 8 23L18 21L21 22L20 26L4 28L1 25C4 19 14 14 15 9Q15 2 5 11Z",
  "M2 5L15 1L19 3Q18 7 12 12C24 10 23 26 10 28Q4 29 2 25L3 22Q10 26 15 20C18 14 10 15 6 17L5 14L12 6L3 9Z",
  "M9 1L12 3L5 17L13 16L14 8L17 6L18 9L17 16L21 15L22 19L17 20L17 27L13 29L12 26L13 20L2 22L0 19Q5 9 9 1Z",
];

// Four equilateral faces. Each vertex carries the same number on its three
// adjoining faces, so the upright tip reads correctly from any side.
export function CompanionDie({value, companion}:{value:number; companion:string}) {
  const base = [1,2,3,4].filter(n => n !== value);
  const faces = base.map((n,i) => [value,n,base[(i+1)%3]]);
  faces.push([base[2],base[1],base[0]]);
  return <div className="aid-die" data-d4={value} data-painter={companion} aria-hidden="true">
    <div className="aid-solid">
      {/* Small facets close the four whittled corners as the die turns. */}
      {[60,180,300].map(angle=><i key={angle} className="aid-corner" style={{
        transform: "rotateY("+angle+"deg) translateZ(calc(var(--edge)*.51577)) rotateX(-19.471deg)"
      }}/>)}
      <i className="aid-corner aid-tip"/>
      {faces.map((marks,i)=><div key={i} className="aid-facet" style={{
        transform: i===3 ? "translateZ(calc(var(--edge)*.288675)) rotateY(180deg) rotateX(-90deg)" : "rotateY("+(120*i)+"deg) translateZ(calc(var(--edge)*.288675)) rotateX(19.471deg)"
      }}>
        {marks.map((n,j)=><svg key={j} viewBox="0 0 22 30" focusable="false">
          <path d={paintedMarks[n-1]} fill="currentColor"/>
        </svg>)}
      </div>)}
    </div>
  </div>;
}
