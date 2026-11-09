import { listPosts } from "@/api/index.js";
import { Icon } from "@/components/ui/Icon.jsx";
import EmptyState from "@/components/ui/EmptyState.jsx";
import PostFeed from "@/components/posts/PostFeed.jsx";
import { useData } from "@/lib/useData.js";
import "./Distrito.css";

export default function Distrito({ onCompose }) {
  const { data: posts = [], loading } = useData(listPosts);
  const avisos = posts.filter(p => p.kind === "aviso");
  const problemas = posts.filter(p => p.kind === "incidencia");
  const propuestas = posts.filter(p => p.kind === "propuesta");
  const abiertos = problemas.filter(p => p.status !== "resuelto").length;

  return (
    <>
      <header className="page-head">
        <h1>Distrito</h1>
        <p>Avisos oficiales del Distrito Bellavista-La Palmera, problemas de la calle y propuestas de los vecinos.</p>
      </header>

      <dl className="stats">
        <a className="card" href="#avisos" onClick={e => jump(e, "avisos")}><dt>Avisos oficiales</dt><dd>{avisos.length}</dd></a>
        <a className="card" href="#problemas" onClick={e => jump(e, "problemas")}><dt>Problemas sin resolver</dt><dd>{abiertos}</dd></a>
        <a className="card" href="#propuestas" onClick={e => jump(e, "propuestas")}><dt>Propuestas</dt><dd>{propuestas.length}</dd></a>
      </dl>

      <div className="distrito-actions">
        <button className="btn btn-primary" onClick={() => onCompose("incidencia")}>
          <Icon name="alert" />
          <span className="txt">Avisar de un problema</span>
        </button>
        <button className="btn" onClick={() => onCompose("propuesta")}>
          <Icon name="lightbulb" />
          <span className="txt">Proponer una mejora</span>
        </button>
      </div>

      <h2 id="avisos" className="section-label">Avisos oficiales</h2>
      <PostFeed
        posts={avisos}
        loading={loading}
        empty={<EmptyState icon="megaphone" title="No hay avisos oficiales" text="Los avisos del Distrito aparecerán aquí, destacados." />}
      />

      <h2 id="problemas" className="section-label">Problemas avisados por los vecinos</h2>
      <PostFeed
        posts={problemas}
        loading={loading}
        empty={<EmptyState icon="alert" title="No hay problemas avisados" text="Si ves algo que arreglar en la calle, avisa al Distrito desde aquí." />}
      />

      <h2 id="propuestas" className="section-label">Propuestas de los vecinos</h2>
      <PostFeed
        posts={propuestas}
        loading={loading}
        empty={<EmptyState icon="lightbulb" title="No hay propuestas todavía" text="Con 300 apoyos de vecinos, una propuesta llega a la Junta Municipal." />}
      />
    </>
  );
}

function jump(e, id) {
  e.preventDefault();
  document.getElementById(id).scrollIntoView({ behavior: "smooth", block: "start" });
}
