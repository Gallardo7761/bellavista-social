import { useState } from "react";
import { Icon } from "@/components/ui/Icon.jsx";
import Avatar from "@/components/ui/Avatar.jsx";
import Verified from "@/components/ui/Verified.jsx";
import TypeTag from "@/components/ui/TypeTag.jsx";
import KindTag from "@/components/posts/KindTag.jsx";
import PlaceLink from "@/components/ui/PlaceLink.jsx";
import Comments from "@/components/posts/Comments.jsx";
import { deletePost, toggleLike, toggleSupport } from "@/api/index.js";
import { STATUSES, SUPPORT_GOAL } from "@/data/kinds.js";
import { timeAgo, fullDate } from "@/lib/dates.js";
import { plural } from "@/lib/text.js";
import { toast, toastError } from "@/lib/toast.js";
import "./PostCard.css";

function StatusSteps({ status }) {
  const current = STATUSES.findIndex(s => s.value === status);
  return (
    <ol className="status" aria-label={`Estado del aviso: ${STATUSES[current].label}`}>
      {STATUSES.map((s, i) => (
        <li key={s.value} className={i <= current ? "done" : ""} aria-current={i === current ? "step" : undefined}>
          <span className="status-dot">{i <= current && <Icon name="tick" />}</span>
          <span className="txt">{s.label}</span>
        </li>
      ))}
    </ol>
  );
}

function Support({ post }) {
  const reached = post.supports >= SUPPORT_GOAL;

  function support() {
    toggleSupport(post.id).then(on => on && toast("Gracias. Tu apoyo se ha sumado a la propuesta"), toastError);
  }

  return (
    <div className="support">
      <div className="track" role="progressbar" aria-valuemin={0} aria-valuemax={SUPPORT_GOAL} aria-valuenow={Math.min(post.supports, SUPPORT_GOAL)} aria-label="Apoyos de vecinos">
        <div className="fill" style={{ width: `${Math.min(100, (post.supports / SUPPORT_GOAL) * 100)}%` }} />
      </div>
      <p>
        <b>{plural(post.supports, "vecino la apoya", "vecinos la apoyan")}.</b>{" "}
        {reached ? "Ya tiene los apoyos para llegar a la Junta Municipal." : `Con ${SUPPORT_GOAL} llega a la Junta Municipal del Distrito.`}
      </p>
      <button className={`btn ${post.supported ? "" : "btn-primary"}`} aria-pressed={post.supported} onClick={support}>
        {post.supported && <Icon name="tick" />}
        <span className="txt">{post.supported ? "Ya la apoyas" : "Apoyar esta propuesta"}</span>
      </button>
    </div>
  );
}

export default function PostCard({ post, expanded = false }) {
  const [open, setOpen] = useState(expanded);
  const a = post.author;
  const official = post.kind === "aviso";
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
    <article className={`card post ${official ? "official" : ""}`} aria-labelledby={`p${post.id}`}>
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
          </a>
        </div>
        {post.mine && (
          <button className="icon-btn" aria-label="Borrar publicación" onClick={remove}>
            <Icon name="trash" />
          </button>
        )}
      </header>

      <div className="post-body">
        <KindTag kind={post.kind} />
        {post.title && <h3 className="post-title">{post.title}</h3>}
        <p className="post-text">{post.text}</p>
        <PlaceLink id={post.placeId} />
        {post.kind === "incidencia" && <StatusSteps status={post.status} />}
        {post.kind === "propuesta" && <Support post={post} />}
      </div>

      <div className="post-actions">
        <button className="like" aria-pressed={post.liked} onClick={() => toggleLike(post.id).catch(toastError)}>
          <Icon name="heart" filled={post.liked} />
          <span className="txt">Me gusta{post.likes > 0 && <b> · {post.likes}</b>}</span>
        </button>
        <button aria-expanded={open} onClick={() => setOpen(o => !o)}>
          <Icon name="comment" />
          <span className="txt">Comentar{post.comments.length > 0 && <b> · {post.comments.length}</b>}</span>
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
