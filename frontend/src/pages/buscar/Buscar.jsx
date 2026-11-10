import { useEffect, useState } from "react";
import { search } from "@/api/index.js";
import { Icon } from "@/components/ui/Icon.jsx";
import Avatar from "@/components/ui/Avatar.jsx";
import DateChip from "@/components/ui/DateChip.jsx";
import EmptyState from "@/components/ui/EmptyState.jsx";
import PlaceLink from "@/components/ui/PlaceLink.jsx";
import PostCard from "@/components/posts/PostCard.jsx";
import TypeTag from "@/components/ui/TypeTag.jsx";
import { useData } from "@/lib/useData.js";
import { longDate } from "@/lib/dates.js";
import "./Buscar.css";

export default function Buscar({ params }) {
  const initial = params.get("q") || "";
  const [q, setQ] = useState(initial);
  const { data: found } = useData(() => search(q), [q]);
  const total = found ? found.posts.length + found.events.length + found.entities.length + found.places.length : 0;

  useEffect(() => setQ(initial), [initial]);

  return (
    <>
      <header className="page-head">
        <h1>Buscar</h1>
        <p>Publicaciones, actividades, entidades y lugares de Bellavista.</p>
      </header>
      <form className="card search-box" role="search" onSubmit={e => e.preventDefault()}>
        <Icon name="search" />
        <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="¿Qué buscas?" aria-label="¿Qué buscas?" autoFocus />
      </form>

      <br></br>

      {q.trim() && found && total === 0 && (
        <EmptyState icon="search" title={`No hay resultados para «${q.trim()}»`} text="Prueba con otras palabras o con menos." />
      )}

      {found?.places.length > 0 && (
        <section>
          <h2 className="section-label">Lugares</h2>
          <div className="card result-list">
            {found.places.map(p => <PlaceLink key={p.id} id={p.id} />)}
          </div>
        </section>
      )}

      {found?.entities.length > 0 && (
        <section>
          <h2 className="section-label">Entidades</h2>
          <div className="card result-list">
            {found.entities.map(a => (
              <a key={a.id} className="result" href="#/barrio">
                <Avatar acc={a} size="sm" />
                <div><b>{a.name}</b> <TypeTag acc={a} /><small>{a.desc}</small></div>
              </a>
            ))}
          </div>
        </section>
      )}

      {found?.events.length > 0 && (
        <section>
          <h2 className="section-label">Actividades</h2>
          <div className="card result-list">
            {found.events.map(e => (
              <a key={e.id} className="result" href="#/agenda">
                <DateChip iso={e.date} />
                <div><b>{e.title}</b><small>{longDate(e.date)}, a las {e.time}</small></div>
              </a>
            ))}
          </div>
        </section>
      )}

      {found?.posts.length > 0 && (
        <section>
          <h2 className="section-label">Publicaciones</h2>
          <div className="feed">
            {found.posts.map(p => <PostCard key={p.id} post={p} />)}
          </div>
        </section>
      )}
    </>
  );
}
