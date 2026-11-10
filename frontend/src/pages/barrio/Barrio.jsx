import { useState } from "react";
import { listDirectory, toggleFollow } from "@/api/index.js";
import { Icon } from "@/components/ui/Icon.jsx";
import Avatar from "@/components/ui/Avatar.jsx";
import Verified from "@/components/ui/Verified.jsx";
import TypeTag from "@/components/ui/TypeTag.jsx";
import PlaceLink from "@/components/ui/PlaceLink.jsx";
import EmptyState from "@/components/ui/EmptyState.jsx";
import FilterBar from "@/components/ui/FilterBar.jsx";
import Loading from "@/components/ui/Loading.jsx";
import { useData } from "@/lib/useData.js";
import { toast, toastError } from "@/lib/toast.js";
import "./Barrio.css";

const FILTERS = [
  ["todo", "Todo"],
  ["asociacion", "Asociaciones"],
  ["bar", "Bares"],
  ["comercio", "Comercios"],
  ["otros", "Servicios públicos, hermandades y clubes"],
];

const OTHERS = ["publico", "hermandad", "club"];

export default function Barrio() {
  const [filter, setFilter] = useState("todo");
  const { data: directory = [], loading } = useData(listDirectory);
  const items = directory.filter(d => filter === "todo" || d.type === filter || (filter === "otros" && OTHERS.includes(d.type)));

  function follow(d) {
    toggleFollow(d).then(on => toast(on ? `Ahora sigues a ${d.name}` : `Has dejado de seguir a ${d.name}`), toastError);
  }

  return (
    <>
      <header className="page-head">
        <h1>El barrio</h1>
        <p>Asociaciones, bares, comercios y entidades de Bellavista.</p>
      </header>
      <div className="more-links">
        <a className="card" href="#/historia">
          <Icon name="book" />
          <div><b>Historia de Bellavista</b><small>De 1925 al centenario</small></div>
        </a>
        <a className="card" href="#/proyecto">
          <Icon name="info" />
          <div><b>Sobre este proyecto</b><small>Qué es y para qué sirve</small></div>
        </a>
        <a className="card" href="#/privacidad">
          <Icon name="shield" />
          <div><b>Privacidad</b><small>Sin rastreadores ni publicidad</small></div>
        </a>
        <a className="card" href="#/normas">
          <Icon name="rules" />
          <div><b>Normas de la comunidad</b><small>Cómo nos tratamos aquí</small></div>
        </a>
        <a className="card" href="#/entidades">
          <Icon name="people" />
          <div><b>Tus entidades</b><small>Da de alta tu asociación, bar o comercio</small></div>
        </a>
      </div>

      <h2 className="section-label">Quién es quién</h2>
      {loading && <Loading />}
      {!loading && directory.length === 0 && (
        <EmptyState icon="people" title="Aún no hay entidades registradas" text="Las asociaciones, hermandades, clubes, bares y comercios del barrio aparecerán aquí cuando se den de alta." />
      )}
      {directory.length > 0 && (
        <>
          <FilterBar options={FILTERS} value={filter} onChange={setFilter} label="Mostrar" />
          <div className="dir-grid">
            {items.map(d => (
              <article key={d.id} className="card dir-card">
                <header>
                  <Avatar acc={d} />
                  <div>
                    <h3>{d.name} {d.verified && <Verified />}</h3>
                    <TypeTag acc={d} />
                  </div>
                </header>
                <p>{d.desc}</p>
                <PlaceLink id={d.placeId} />
                <footer>
                  <button className="btn" aria-pressed={d.followed} onClick={() => follow(d)}>
                    {d.followed && <Icon name="tick" />}
                    <span className="txt">{d.followed ? "Siguiendo" : "Seguir"}</span>
                  </button>
                </footer>
              </article>
            ))}
          </div>
          {items.length === 0 && <EmptyState icon="people" title="No hay entidades de este tipo" text="Prueba con otro filtro." />}
        </>
      )}
    </>
  );
}
