import { useEffect, useState } from "react";
import { getMe, listPosts, updateMe } from "@/api/index.js";
import Avatar from "@/components/ui/Avatar.jsx";
import PostFeed from "@/components/posts/PostFeed.jsx";
import EmptyState from "@/components/ui/EmptyState.jsx";
import { MAX_NAME } from "@/data/kinds.js";
import { useData } from "@/lib/useData.js";
import { usePrefs } from "@/lib/prefs.js";
import { toast, toastError } from "@/lib/toast.js";
import "./Perfil.css";

export default function Perfil({ onCompose }) {
  const prefs = usePrefs();
  const { data: me } = useData(getMe);
  const { data: posts = [], loading } = useData(listPosts);
  const [name, setName] = useState("");
  const mine = posts.filter(p => p.mine);

  useEffect(() => setName(me?.name || ""), [me?.name]);

  function saveName(e) {
    e.preventDefault();
    updateMe({ name }).then(() => toast("Nombre guardado"), toastError);
  }

  return (
    <>
      <header className="page-head">
        <h1>Tu perfil</h1>
        <p>Tu nombre, cómo quieres ver la web y lo que has publicado.</p>
      </header>

      <form className="card pad profile-form" onSubmit={saveName}>
        {me && <Avatar acc={{ ...me, name: name || "Tú" }} />}
        <label className="field">
          <span>Tu nombre</span>
          <input className="input" value={name} onChange={e => setName(e.target.value)} maxLength={MAX_NAME} autoComplete="name" placeholder="Así te verán tus vecinos" required />
        </label>
        <button className="btn btn-primary" disabled={!name.trim() || name.trim() === me?.name}><span className="txt">Guardar</span></button>
      </form>

      <h2 className="section-label">Cómo se ve</h2>
      <div className="card settings">
        <button role="switch" aria-checked={prefs.large} onClick={prefs.toggleSize}>
          <span><b>Letra grande</b><small>Todo el texto de la web se ve más grande</small></span>
          <i aria-hidden="true" />
        </button>
        <button role="switch" aria-checked={prefs.dark} onClick={prefs.toggleTheme}>
          <span><b>Modo oscuro</b><small>Fondo oscuro, más cómodo de noche</small></span>
          <i aria-hidden="true" />
        </button>
      </div>

      <h2 className="section-label">Tus publicaciones</h2>
      <PostFeed
        posts={mine}
        loading={loading}
        empty={
          <EmptyState
            icon="comment"
            title="Todavía no has publicado nada"
            action={<button className="btn btn-primary" onClick={() => onCompose()}><span className="txt">Publicar algo</span></button>}
          />
        }
      />
    </>
  );
}
