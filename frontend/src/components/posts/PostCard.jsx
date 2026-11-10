import { useState } from "react";
import { Icon } from "@/components/ui/Icon.jsx";
import Avatar from "@/components/ui/Avatar.jsx";
import Verified from "@/components/ui/Verified.jsx";
import TypeTag from "@/components/ui/TypeTag.jsx";
import KindTag from "@/components/posts/KindTag.jsx";
import PlaceLink from "@/components/ui/PlaceLink.jsx";
import Comments from "@/components/posts/Comments.jsx";
import { deletePost, setPostResolved, setPostStatus, toggleLike, toggleSupport, updatePost } from "@/api/index.js";
import { MAX_TEXT, STATUSES } from "@/data/kinds.js";
import { timeAgo, fullDate } from "@/lib/dates.js";
import { openReport } from "@/lib/report.js";
import { plural } from "@/lib/text.js";
import { toast, toastError } from "@/lib/toast.js";
import "./PostCard.css";

function StatusSteps({ post }) {
  const current = STATUSES.findIndex(s => s.value === post.status);
  const next = STATUSES[current + 1];

  function advance() {
    setPostStatus(post.id, next.value).then(() => toast(`Marcado como ${next.label.toLowerCase()}`), toastError);
  }

  return (
    <>
      <ol className="status" aria-label={`Estado del problema: ${STATUSES[current].label}`}>
        {STATUSES.map((s, i) => {
          const when = post.statusHistory.findLast(h => h.status === s.value)?.at;
          return (
            <li key={s.value} className={i <= current ? "done" : ""} aria-current={i === current ? "step" : undefined}>
              <span className="status-dot">{i <= current && <Icon name="tick" />}</span>
              <span className="txt">{s.label}</span>
              {when && i <= current && <small>{timeAgo(when)}</small>}
            </li>
          );
        })}
      </ol>
      {post.mine && next && (
        <button className="btn status-change" onClick={advance}>
          <Icon name="tick" />
          <span className="txt">{next.action}</span>
        </button>
      )}
    </>
  );
}

function Support({ post }) {
  function support() {
    toggleSupport(post).then(on => on && toast("Gracias. Tu apoyo se ha sumado a la propuesta"), toastError);
  }

  return (
    <div className="support">
      <p><b>{plural(post.supports, "vecino la apoya", "vecinos la apoyan")}.</b></p>
      <button className={`btn ${post.supported ? "" : "btn-primary"}`} aria-pressed={post.supported} onClick={support}>
        {post.supported && <Icon name="tick" />}
        <span className="txt">{post.supported ? "Ya la apoyas" : "Apoyar esta propuesta"}</span>
      </button>
    </div>
  );
}

function Resolved({ post }) {
  function toggle() {
    setPostResolved(post.id, !post.resolvedAt).then(() => toast(post.resolvedAt ? "Vuelve a estar sin resolver" : "Marcado como resuelto"), toastError);
  }

  return (
    <div className="resolved">
      {post.resolvedAt && <p className="resolved-badge"><Icon name="tick" /><span className="txt">Resuelto</span></p>}
      {post.mine && (
        <button className="btn" onClick={toggle}>
          <span className="txt">{post.resolvedAt ? "Marcar como no resuelto" : "Ya ha aparecido"}</span>
        </button>
      )}
    </div>
  );
}

function Photos({ photos }) {
  if (photos.length === 0) return null;
  return (
    <div className={`post-photos n${Math.min(photos.length, 4)}`}>
      {photos.map(p => (
        <a key={p.id} href={p.url} target="_blank" rel="noreferrer">
          <img src={p.url} alt="Foto adjunta" loading="lazy" />
        </a>
      ))}
    </div>
  );
}

function EditForm({ post, onDone }) {
  const [title, setTitle] = useState(post.title || "");
  const [text, setText] = useState(post.text);
  const [busy, setBusy] = useState(false);

  function save(e) {
    e.preventDefault();
    setBusy(true);
    updatePost(post.id, { title, text, placeId: post.placeId })
      .then(() => {
        toast("Cambios guardados");
        onDone();
      }, toastError)
      .finally(() => setBusy(false));
  }

  return (
    <form className="post-edit" onSubmit={save}>
      {post.kind === "propuesta" && (
        <input className="input" value={title} onChange={e => setTitle(e.target.value)} maxLength={120} required aria-label="Título" />
      )}
      <textarea className="input" rows={4} value={text} onChange={e => setText(e.target.value)} maxLength={MAX_TEXT} required aria-label="Mensaje" />
      <div className="post-edit-actions">
        <button className="btn btn-primary" disabled={busy}><span className="txt">Guardar</span></button>
        <button type="button" className="btn btn-ghost" onClick={onDone}><span className="txt">Cancelar</span></button>
      </div>
    </form>
  );
}

export default function PostCard({ post, expanded = false }) {
  const [open, setOpen] = useState(expanded);
  const [editing, setEditing] = useState(false);
  const a = post.author;
  const url = `${location.origin}${location.pathname}#/post/${post.id}`;

  function share() {
    if (navigator.share) {
      navigator.share({ title: post.title || `${a.name} en Bellavista`, url }).catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(() => toast("Enlace copiado"), () => prompt("Copia este enlace:", url));
    } else {
      prompt("Copia este enlace:", url);
    }
  }

  function remove() {
    if (!confirm("¿Borrar esta publicación? No se puede deshacer.")) return;
    deletePost(post.id).then(() => toast("Publicación borrada"), toastError);
  }

  return (
    <article className="card post" aria-labelledby={`p${post.id}`}>
      <header className="post-head">
        <Avatar acc={a} />
        <div className="post-who">
          <div className="post-name-row">
            <span className="post-name" id={`p${post.id}`}>{a.name}</span>
            {a.verified && <Verified />}
            <TypeTag acc={a} />
          </div>
          <a className="post-time" href={`#/post/${post.id}`}>
            <time dateTime={new Date(post.createdAt).toISOString()} title={fullDate(post.createdAt)}>{timeAgo(post.createdAt)}</time>
            {post.edited && <span> · editado</span>}
          </a>
        </div>
        {post.mine ? (
          <div className="post-tools">
            {post.canEdit && !editing && (
              <button className="icon-btn" aria-label="Editar publicación" title="Editar" onClick={() => setEditing(true)}>
                <Icon name="edit" />
              </button>
            )}
            <button className="icon-btn" aria-label="Borrar publicación" title="Borrar" onClick={remove}>
              <Icon name="trash" />
            </button>
          </div>
        ) : (
          <button className="icon-btn" aria-label="Denunciar publicación" title="Denunciar" onClick={() => openReport({ type: "POST", id: post.id })}>
            <Icon name="flag" />
          </button>
        )}
      </header>

      <div className="post-body">
        {post.hidden && <p className="post-hidden">Oculta mientras la revisan los moderadores. Solo la ves tú.</p>}
        <KindTag kind={post.kind} />
        {editing ? (
          <EditForm post={post} onDone={() => setEditing(false)} />
        ) : (
          <>
            {post.title && <h3 className="post-title">{post.title}</h3>}
            <p className="post-text">{post.text}</p>
          </>
        )}
        <Photos photos={post.photos} />
        <PlaceLink id={post.placeId} />
        {post.kind === "incidencia" && <StatusSteps post={post} />}
        {post.kind === "propuesta" && <Support post={post} />}
        {post.kind === "perdido" && <Resolved post={post} />}
      </div>

      <div className="post-actions">
        {post.kind !== "propuesta" && (
          <button className="like" aria-pressed={post.liked} onClick={() => toggleLike(post).catch(toastError)}>
            <Icon name="heart" filled={post.liked} />
            <span className="txt">Me gusta{post.likes > 0 && <b> · {post.likes}</b>}</span>
          </button>
        )}
        <button aria-expanded={open} onClick={() => setOpen(o => !o)}>
          <Icon name="comment" />
          <span className="txt">Comentar{post.commentCount > 0 && <b> · {post.commentCount}</b>}</span>
        </button>
        <button onClick={share}>
          <Icon name="share" />
          <span className="txt">Compartir</span>
        </button>
      </div>

      {open && <Comments post={post} autoFocus={!expanded} />}
    </article>
  );
}
