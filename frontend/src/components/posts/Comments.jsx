import { useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon.jsx";
import Avatar from "@/components/ui/Avatar.jsx";
import Loading from "@/components/ui/Loading.jsx";
import { addComment, deleteComment, listComments, updateComment } from "@/api/index.js";
import { MAX_COMMENT } from "@/data/kinds.js";
import { timeAgo } from "@/lib/dates.js";
import { openReport } from "@/lib/report.js";
import { toastError } from "@/lib/toast.js";
import { useData } from "@/lib/useData.js";
import { useSession } from "@/lib/useSession.js";
import "./Comments.css";

export default function Comments({ post, autoFocus }) {
  const session = useSession();
  const { data: comments = [], loading } = useData(() => listComments(post.id), [post.id]);
  const [text, setText] = useState("");
  const [replyTo, setReplyTo] = useState(null);
  const [editing, setEditing] = useState(null);
  const [editText, setEditText] = useState("");
  const input = useRef(null);
  const top = comments.filter(c => !c.parentId);
  const repliesOf = id => comments.filter(c => c.parentId === id);

  function submit(e) {
    e.preventDefault();
    addComment(post.id, text, replyTo?.id).then(() => {
      setText("");
      setReplyTo(null);
    }, toastError);
  }

  function reply(c) {
    setReplyTo(c);
    input.current?.focus();
  }

  function startEdit(c) {
    setEditing(c.id);
    setEditText(c.text);
  }

  function saveEdit(e) {
    e.preventDefault();
    updateComment(editing, editText).then(() => setEditing(null), toastError);
  }

  function remove(c) {
    if (!confirm("¿Borrar este comentario?")) return;
    deleteComment(c.id).catch(toastError);
  }

  function renderComment(c, isReply) {
    if (c.deleted) {
      return <div className="bubble deleted"><p>Comentario borrado</p></div>;
    }
    return (
      <>
        <Avatar acc={c.author} size="sm" />
        <div className="comment-main">
          {editing === c.id ? (
            <form className="comment-edit" onSubmit={saveEdit}>
              <input className="input" value={editText} onChange={e => setEditText(e.target.value)} maxLength={MAX_COMMENT} aria-label="Editar comentario" autoFocus />
              <button className="btn btn-primary"><span className="txt">Guardar</span></button>
              <button type="button" className="btn btn-ghost" onClick={() => setEditing(null)}><span className="txt">Cancelar</span></button>
            </form>
          ) : (
            <div className="bubble">
              <b>{c.author.name}</b>
              <small> · {timeAgo(c.createdAt)}{c.edited && " · editado"}</small>
              <p>{c.text}</p>
            </div>
          )}
          <div className="comment-actions">
            {!isReply && session && <button onClick={() => reply(c)}>Responder</button>}
            {c.canEdit && editing !== c.id && <button onClick={() => startEdit(c)}>Editar</button>}
            {c.mine
              ? <button onClick={() => remove(c)}>Borrar</button>
              : <button onClick={() => openReport({ type: "COMMENT", id: c.id })}>Denunciar</button>}
          </div>
        </div>
      </>
    );
  }

  return (
    <section className="comments" aria-label="Comentarios">
      {loading && <Loading />}
      {top.length > 0 && (
        <ul>
          {top.map(c => (
            <li key={c.id}>
              <div className="comment">{renderComment(c, false)}</div>
              {repliesOf(c.id).length > 0 && (
                <ul className="replies">
                  {repliesOf(c.id).map(r => <li key={r.id}><div className="comment">{renderComment(r, true)}</div></li>)}
                </ul>
              )}
            </li>
          ))}
        </ul>
      )}
      {session ? (
        <>
          {replyTo && (
            <p className="replying">
              <Icon name="reply" />
              <span>Respondiendo a <b>{replyTo.author.name}</b></span>
              <button onClick={() => setReplyTo(null)}>Cancelar</button>
            </p>
          )}
          <form onSubmit={submit}>
            <input
              ref={input}
              className="input"
              value={text}
              onChange={e => setText(e.target.value)}
              maxLength={MAX_COMMENT}
              placeholder={replyTo ? "Escribe tu respuesta" : "Escribe un comentario"}
              aria-label={replyTo ? "Escribe tu respuesta" : "Escribe un comentario"}
              autoFocus={autoFocus}
            />
            <button className="btn btn-primary" disabled={!text.trim()} aria-label="Enviar comentario">
              <Icon name="send" />
            </button>
          </form>
        </>
      ) : (
        <p className="comments-login"><a href="#/entrar">Entra</a> para comentar. No hace falta contraseña.</p>
      )}
    </section>
  );
}
