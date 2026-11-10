import { listPosts } from "@/api/index.js";
import { Icon } from "@/components/ui/Icon.jsx";
import EmptyState from "@/components/ui/EmptyState.jsx";
import PostFeed from "@/components/posts/PostFeed.jsx";
import { useData } from "@/lib/useData.js";
import "./Mejoras.css";

export default function Mejoras({ onCompose }) {
  const { data: posts = [], loading } = useData(listPosts);
  const problemas = posts.filter(p => p.kind === "incidencia");
  const propuestas = posts.filter(p => p.kind === "propuesta");
  const abiertos = problemas.filter(p => p.status !== "resuelto").length;

  return (
    <>
      <header className="page-head">
        <h1>Mejoras</h1>
        <p>Problemas de la calle y propuestas de los vecinos, a la vista de todos.</p>
      </header>

      <dl className="stats">
        <a className="card" href="#problemas" onClick={e => jump(e, "problemas")}><dt>Problemas sin resolver</dt><dd>{abiertos}</dd></a>
        <a className="card" href="#propuestas" onClick={e => jump(e, "propuestas")}><dt>Propuestas</dt><dd>{propuestas.length}</dd></a>
      </dl>

      <div className="mejoras-actions">
        <button className="btn btn-primary" onClick={() => onCompose("incidencia")}>
          <Icon name="alert" />
          <span className="txt">Avisar de un problema</span>
        </button>
        <button className="btn" onClick={() => onCompose("propuesta")}>
          <Icon name="lightbulb" />
          <span className="txt">Proponer una mejora</span>
        </button>
      </div>

      <h2 id="problemas" className="section-label">Problemas avisados por los vecinos</h2>
      <PostFeed
        posts={problemas}
        loading={loading}
        empty={<EmptyState icon="alert" title="No hay problemas avisados" text="Si ves algo que arreglar en la calle, cuéntalo aquí para que lo vean los vecinos." />}
      />

      <h2 id="propuestas" className="section-label">Propuestas de los vecinos</h2>
      <PostFeed
        posts={propuestas}
        loading={loading}
        empty={<EmptyState icon="lightbulb" title="No hay propuestas todavía" text="Propón una mejora para el barrio y deja que otros vecinos la apoyen." />}
      />
    </>
  );
}

function jump(e, id) {
  e.preventDefault();
  document.getElementById(id).scrollIntoView({ behavior: "smooth", block: "start" });
}
