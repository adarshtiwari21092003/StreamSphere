
"use client";

import { useMemo, useState } from "react";

const films = [
  {id:"ss-1",title:"The Last Horizon",genre:"Sci-Fi",year:2025,type:"Film",rating:"U/A 13+",duration:"2h 00m",image:"https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=900",desc:"A crew follows a mysterious signal beyond the edge of known space."},
  {id:"ss-2",title:"Midnight Protocol",genre:"Thriller",year:2024,type:"Series",rating:"U/A 16+",duration:"8 Episodes",image:"https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=900",desc:"A brilliant analyst uncovers a conspiracy hidden in plain sight."},
  {id:"ss-3",title:"Blue Planet",genre:"Nature",year:2025,type:"Documentary",rating:"U",duration:"1h 30m",image:"https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=900",desc:"An intimate journey through the world's most extraordinary oceans."},
  {id:"ss-4",title:"Neon District",genre:"Drama",year:2023,type:"Series",rating:"U/A 16+",duration:"6 Episodes",image:"https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=900",desc:"Every city has a secret. This one has a thousand."},
  {id:"ss-5",title:"Into the Wild",genre:"Adventure",year:2024,type:"Film",rating:"U/A 13+",duration:"1h 50m",image:"https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=900",desc:"A search for meaning takes one traveler off the map."},
  {id:"ss-6",title:"Parallel",genre:"Sci-Fi",year:2025,type:"Film",rating:"U/A 13+",duration:"1h 40m",image:"https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=900",desc:"Two timelines. One decision. Infinite consequences."}
];

export default function Home() {
  const [query,setQuery] = useState("");
  const [genre,setGenre] = useState("All");
  const [saved,setSaved] = useState<string[]>([]);
  const [selected,setSelected] = useState<typeof films[number]|null>(null);
  const [tab,setTab] = useState("Home");
  const [plansOpen,setPlansOpen] = useState(false);
  const [previewOpen,setPreviewOpen] = useState(false);

  const filtered = useMemo(
    () => films.filter(f =>
      (genre==="All" || f.genre===genre) &&
      f.title.toLowerCase().includes(query.toLowerCase()) &&
      (tab!=="Series" || f.type==="Series") &&
      (tab!=="Movies" || f.type==="Film")
    ),
    [genre,query,tab]
  );

  const toggle = (id:string) =>
    setSaved(s => s.includes(id) ? s.filter(x=>x!==id) : [...s,id]);

  const closeModals = () => {
    setSelected(null);
    setPlansOpen(false);
    setPreviewOpen(false);
  };

  return (
    <main>
      <nav className="nav">
        <div className="brand"><span className="brand-mark">S</span> STREAM<span>SPHERE</span></div>
        <div className="navlinks">
          {["Home","Series","Movies","My List"].map(x =>
            <button className={tab===x?"active":""} onClick={()=>{
              setTab(x);
              setGenre(x==="My List"?"Saved":"All");
            }} key={x}>{x}</button>
          )}
        </div>
        <div className="navright">
          <div className="search">
            <span>⌕</span>
            <input placeholder="Search titles..." value={query} onChange={e=>setQuery(e.target.value)}/>
          </div>
          <span className="avatar">A</span>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-bg"></div>
        <div className="hero-content">
          <div className="eyebrow"><span className="dot"></span> STREAMSPHERE ORIGINAL</div>
          <h1>Stories that<br/><em>stay with you.</em></h1>
          <p className="hero-copy">Go beyond the ordinary. Discover award-winning films, unforgettable series, and worlds waiting to be explored.</p>
          <div className="hero-meta">
            <span>2025</span><span className="pill">U/A 13+</span><span>2h 08m</span><span className="gold">★ 9.2</span>
          </div>
          <div className="hero-actions">
            <button className="primary" onClick={()=>setSelected(films[0])}>▶ &nbsp; Explore title</button>
            <button className="secondary" onClick={()=>toggle("ss-1")}>
              {saved.includes("ss-1")?"✓ Added to My List":"+ My List"}
            </button>
          </div>
        </div>
        <div className="hero-caption">FEATURED PREMIERE <span>01 / 06</span></div>
      </section>

      <section className="catalog">
        <div className="section-head">
          <div>
            <div className="eyebrow">HANDPICKED FOR YOU</div>
            <h2>{tab==="My List"?"Your watchlist":"Explore the collection"}</h2>
          </div>
          <div className="filters">
            {["All","Sci-Fi","Thriller","Nature","Drama","Adventure"].map(g =>
              <button key={g} className={genre===g?"chosen":""} onClick={()=>{
                setGenre(g);
                setTab("Home");
              }}>{g}</button>
            )}
          </div>
        </div>

        <div className="grid">
          {(genre==="Saved"
            ? films.filter(f=>saved.includes(f.id))
            : filtered
          ).map((f,i) =>
            <article className="film" key={f.id} style={{animationDelay:`${i*70}ms`}}>
              <button className="poster" onClick={()=>setSelected(f)} style={{
                backgroundImage:`linear-gradient(0deg,rgba(7,8,15,.95),transparent 65%),url(${f.image})`
              }}>
                <span className="play">▶</span>
                <span className="poster-type">{f.type}</span>
                <span className="poster-title">{f.title}</span>
              </button>
              <div className="film-info">
                <div><h3>{f.title}</h3><p>{f.year} · {f.genre} · {f.duration}</p></div>
                <button className="save" onClick={()=>toggle(f.id)} aria-label="Save title">
                  {saved.includes(f.id)?"♥":"＋"}
                </button>
              </div>
            </article>
          )}
        </div>

        {((genre==="Saved" && !saved.length) || (genre!=="Saved" && !filtered.length)) &&
          <div className="empty">No titles found. Try another title or genre.</div>
        }

        <div className="membership">
          <div>
            <div className="eyebrow">YOUR NEXT CHAPTER</div>
            <h2>One membership.<br/><em>Endless possibilities.</em></h2>
            <p>Build your watchlist and pick up right where you left off.</p>
          </div>
          <button className="primary" onClick={()=>setPlansOpen(true)}>
            Explore plans ↗
          </button>
        </div>
      </section>

      <footer>
        <div className="brand"><span className="brand-mark">S</span> STREAM<span>SPHERE</span></div>
        <span>© 2026 StreamSphere · Stories without limits.</span>
        <span>Help　 Privacy　 Terms</span>
      </footer>

      {selected && (
        <div className="modal" onClick={closeModals}>
          <div className="modal-card" onClick={e=>e.stopPropagation()} style={{
            backgroundImage:`linear-gradient(0deg,#0b0c13 10%,transparent),url(${selected.image})`
          }}>
            <button className="close" onClick={closeModals}>×</button>
            <div className="modal-copy">
              <div className="eyebrow">STREAMSPHERE TITLE</div>
              <h2>{selected.title}</h2>
              <p>{selected.year} · {selected.genre} · {selected.rating} · {selected.duration}</p>
              <p>{selected.desc}</p>
              <button className="primary" onClick={()=>setPreviewOpen(true)}>▶ &nbsp; Play preview</button>
              <button className="secondary" onClick={()=>toggle(selected.id)}>
                {saved.includes(selected.id)?"✓ In My List":"+ My List"}
              </button>
            </div>
          </div>
        </div>
      )}

      {plansOpen && (
        <div className="modal" onClick={()=>setPlansOpen(false)}>
          <div className="modal-card" onClick={e=>e.stopPropagation()} style={{
            backgroundImage:"linear-gradient(135deg,#17192b,#0b0c13)"
          }}>
            <button className="close" onClick={()=>setPlansOpen(false)}>×</button>
            <div className="modal-copy">
              <div className="eyebrow">STREAMSPHERE MEMBERSHIP</div>
              <h2>Choose your experience.</h2>
              <p>Explore the membership options.</p>
              <div style={{display:"grid",gap:14,marginTop:20}}>
                {[
                  {name:"Basic",price:"Free",detail:"Explore the collection and build your watchlist."},
                  {name:"Standard",price:"Coming soon",detail:"A planned streaming membership."},
                  {name:"Premium",price:"Coming soon",detail:"A planned premium viewing experience."}
                ].map(plan=>(
                  <div key={plan.name} style={{
                    border:"1px solid #ffffff30",
                    borderRadius:12,
                    padding:16,
                    background:"#ffffff0d"
                  }}>
                    <h3>{plan.name} — {plan.price}</h3>
                    <p>{plan.detail}</p>
                  </div>
                ))}
              </div>
              <p style={{fontSize:13,marginTop:18}}>Paid subscriptions and checkout are not yet enabled.</p>
            </div>
          </div>
        </div>
      )}

      {previewOpen && selected && (
        <div className="modal" onClick={()=>setPreviewOpen(false)}>
          <div className="modal-card" onClick={e=>e.stopPropagation()} style={{
            backgroundImage:"linear-gradient(135deg,#17192b,#0b0c13)"
          }}>
            <button className="close" onClick={()=>setPreviewOpen(false)}>×</button>
            <div className="modal-copy">
              <div className="eyebrow">STREAMSPHERE PREVIEW</div>
              <h2>{selected.title}</h2>
              <div style={{
                minHeight:190,
                display:"grid",
                placeItems:"center",
                textAlign:"center",
                padding:20,
                borderRadius:12,
                background:"#00000080",
                border:"1px solid #ffffff30"
              }}>
                <div>
                  <div style={{fontSize:42}}>▶</div>
                  <h3>Preview coming soon</h3>
                  <p>A video preview has not been added for this title yet.</p>
                </div>
              </div>
              <button className="secondary" onClick={()=>setPreviewOpen(false)}>Close preview</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
