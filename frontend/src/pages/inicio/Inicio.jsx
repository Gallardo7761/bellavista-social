import { useState } from "react";
import { getMe, listEvents, listPosts } from "@/api/index.js";
import { Icon } from "@/components/ui/Icon.jsx";
import Avatar from "@/components/ui/Avatar.jsx";
import DateChip from "@/components/ui/DateChip.jsx";
import EmptyState from "@/components/ui/EmptyState.jsx";
import FilterBar from "@/components/ui/FilterBar.jsx";
import PostFeed from "@/components/posts/PostFeed.jsx";
import { placeById } from "@/data/places.js";
import { useData } from "@/lib/useData.js";
import "./Inicio.css";

const FILTERS = [
  ["todo", "Todo"],
  ["aviso", "Avisos del Distrito"],
  ["vecinal", "Vecinos"],
  ["propuesta", "Propuestas"],
  ["incidencia", "Problemas en la calle"],
  ["comercio", "Comercios"],
];

const FILTER_KINDS = {
  aviso: ["aviso"],
  vecinal: ["vecinal", "perdido"],
  propuesta: ["propuesta"],
  incidencia: ["incidencia"],
  comercio: ["oferta"],
};

export default function Inicio({ onCompose }) {
  const [filter, setFilter] = useState("todo");
  const { data: posts = [], loading } = useData(listPosts);
  const { data: events = [] } = useData(listEvents);
  const { data: me } = useData(getMe);
  const kinds = FILTER_KINDS[filter];
  const shown = posts.filter(p => !kinds || kinds.includes(p.kind));
  const thisWeek = events.slice(0, 3);

  return (
    <>
      <section className="card composer-box" aria-label="Publicar">
        <div className="composer-row">
          {me && <Avatar acc={{ ...me, name: me.name || "Tú" }} />}
          <button className="fake-input" onClick={() => onCompose()}><span className="txt">¿Qué está pasando en el barrio?</span></button>
        </div>
        <div className="composer-quick">
          <button onClick={() => onCompose("incidencia")}><Icon name="alert" className="q-red" /><span className="txt">Problema en la calle</span></button>
          <button onClick={() => onCompose("propuesta")}><Icon name="lightbulb" className="q-amber" /><span className="txt">Propuesta</span></button>
          <button onClick={() => onCompose("perdido")}><Icon name="paw" className="q-green" /><span className="txt">Perdido</span></button>
        </div>
      </section>

      {thisWeek.length > 0 && (
        <section aria-labelledby="semana">
          <h2 id="semana" className="section-label">Próximamente en el barrio</h2>
          <div className="week">
            {thisWeek.map(e => (
              <a key={e.id} className="week-card" href="#/agenda">
                <DateChip iso={e.date} />
                <div className="week-text">
                  <strong>{e.title}</strong>
                  <small>{placeById[e.placeId]?.name}</small>
                </div>
              </a>
            ))}
          </div>
        </section>
      )}

      <h2 className="sr-only">Publicaciones</h2>
      <FilterBar options={FILTERS} value={filter} onChange={setFilter} label="Mostrar publicaciones de" />
      <PostFeed
        posts={shown}
        loading={loading}
        empty={
          <EmptyState
            icon="comment"
            title={posts.length === 0 ? "Todavía no hay publicaciones" : "No hay publicaciones de este tipo"}
            text={posts.length === 0 ? "Sé el primero en contar algo al barrio." : "Prueba con otro filtro."}
            action={posts.length === 0 && <button className="btn btn-primary" onClick={() => onCompose()}><span className="txt">Publicar algo</span></button>}
          />
        }
      />
    </>
  );
}
