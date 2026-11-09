import { useState } from "react";
import { Icon } from "@/components/ui/Icon.jsx";
import Avatar from "@/components/ui/Avatar.jsx";
import { addComment, deleteComment } from "@/api/index.js";
import { MAX_TEXT } from "@/data/kinds.js";
import { timeAgo } from "@/lib/dates.js";
import { toastError } from "@/lib/toast.js";
import "./Comments.css";

export default function Comments({ post, autoFocus }) {
  const [text, setText] = useState("");

  function submit(e) {
    e.preventDefault();
    addComment(post.id, text).then(() => setText(""), toastError);
  }

  return (
    <section className="comments" aria-label="Comentarios">
      {post.comments.length > 0 && (
        <ul>
          {post.comments.map(c => (
            <li key={c.id}>
              <Avatar acc={c.author} size="sm" />
              <div className="bubble">
                <b>{c.author.name}</b>
                <small> · {timeAgo(c.createdAt)}</small>
                <p>{c.text}</p>
              </div>
              {c.mine && (
                <button className="icon-btn" aria-label="Borrar comentario" onClick={() => deleteComment(c.id).catch(toastError)}>
                  <Icon name="trash" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={submit}>
        <input
          className="input"
          value={text}
          onChange={e => setText(e.target.value)}
          maxLength={MAX_TEXT}
          placeholder="Escribe un comentario"
          aria-label="Escribe un comentario"
          autoFocus={autoFocus}
        />
        <button className="btn btn-primary" disabled={!text.trim()} aria-label="Enviar comentario">
          <Icon name="send" />
        </button>
      </form>
    </section>
  );
}
