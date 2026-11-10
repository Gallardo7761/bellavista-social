import { useEffect, useState } from "react";
import { getMe, listPostsBy, updateMe, uploadPhoto } from "@/api/index.js";
import { Icon } from "@/components/ui/Icon.jsx";
import Avatar from "@/components/ui/Avatar.jsx";
import PostFeed from "@/components/posts/PostFeed.jsx";
import EmptyState from "@/components/ui/EmptyState.jsx";
import PrefsSwitches from "@/components/ui/PrefsSwitches.jsx";
import { MAX_NAME } from "@/data/kinds.js";
import { deleteAccount, signOut } from "@/lib/session.js";
import { toast, toastError } from "@/lib/toast.js";
import { useData } from "@/lib/useData.js";
import { useSession } from "@/lib/useSession.js";
import "./Perfil.css";

function ProfileForm({ me }) {
  const [name, setName] = useState(me.name);
  const [desc, setDesc] = useState(me.desc || "");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setName(me.name);
    setDesc(me.desc || "");
  }, [me]);

  function save(e) {
    e.preventDefault();
    setBusy(true);
    updateMe({ name, desc }).then(() => toast("Perfil guardado"), toastError).finally(() => setBusy(false));
  }

  async function changePhoto(e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      const photo = await uploadPhoto(file);
      await updateMe({ avatarFileId: photo.id });
      toast("Foto cambiada");
    } catch (err) {
      toastError(err);
    }
  }

  return (
    <form className="card pad profile-form" onSubmit={save}>
      <div className="profile-photo">
        <Avatar acc={{ ...me, name: name || me.name }} size="lg" />
        <label className="btn">
          <Icon name="camera" />
          <span className="txt">Cambiar foto</span>
          <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={changePhoto} />
        </label>
      </div>
      <label className="field">
        <span>Tu nombre</span>
        <input className="input" value={name} onChange={e => setName(e.target.value)} maxLength={MAX_NAME} autoComplete="name" placeholder="Así te verán tus vecinos" required />
      </label>
      <label className="field">
        <span>Sobre ti <small>(si quieres)</small></span>
        <textarea className="input" rows={2} maxLength={500} value={desc} onChange={e => setDesc(e.target.value)} />
      </label>
      <button className="btn btn-primary" disabled={busy}><span className="txt">Guardar</span></button>
    </form>
  );
}

export default function Perfil({ onCompose }) {
  const session = useSession();
  const { data: me } = useData(getMe);
  const { data: posts = [], loading } = useData(() => (me ? listPostsBy(me.id) : Promise.resolve([])), [me?.id]);

  function removeAccount() {
    if (!confirm("¿Borrar tu cuenta? Se borrará todo lo que has publicado y no se puede deshacer.")) return;
    deleteAccount().then(() => toast("Tu cuenta se ha borrado"), toastError);
  }

  return (
    <>
      <header className="page-head">
        <h1>Tu perfil</h1>
        <p>Tu nombre, tus ajustes y lo que has publicado.</p>
      </header>

      {me && <ProfileForm me={me} />}

      <h2 className="section-label">Ajustes</h2>
      <PrefsSwitches className="card" />

      <h2 className="section-label">Tu cuenta</h2>
      <div className="card pad account-box">
        {session ? (
          <>
            <p>Has entrado como <b>{session.user.email}</b>. Tu correo no lo ve nadie más.</p>
            {session.user.role === "ADMIN" && <p><a className="link" href="#/moderacion">Ir a la zona de moderación</a></p>}
            <p><a className="link" href="#/entidades">Tus entidades</a></p>
            <div className="account-actions">
              <button className="btn" onClick={signOut}><Icon name="logout" /><span className="txt">Cerrar sesión</span></button>
              <button className="btn btn-danger" onClick={removeAccount}><Icon name="trash" /><span className="txt">Borrar mi cuenta</span></button>
            </div>
          </>
        ) : (
          <>
            <p>Todavía no has entrado. No hace falta contraseña.</p>
            <div className="account-actions">
              <a className="btn btn-primary" href="#/entrar"><span className="txt">Entrar</span></a>
            </div>
          </>
        )}
        <a className="link" href="#/privacidad">Qué datos guardamos y cómo borrarlos</a>
      </div>

      {me && (
        <>
          <h2 className="section-label">Tus publicaciones</h2>
          <PostFeed
            posts={posts}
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
      )}
    </>
  );
}
