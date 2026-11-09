import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon.jsx";
import { createPost, getMe, updateMe } from "@/api/index.js";
import { COMPOSE_KINDS, KINDS, MAX_NAME, MAX_TEXT } from "@/data/kinds.js";
import { PLACES } from "@/data/places.js";
import { useData } from "@/lib/useData.js";
import "./Composer.css";

export default function Composer({ open, initialKind, onClose, onPublished }) {
  const ref = useRef(null);
  const { data: me } = useData(getMe);
  const [kind, setKind] = useState(initialKind);
  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [placeId, setPlaceId] = useState("");
  const [error, setError] = useState("");
  const hint = COMPOSE_KINDS.find(k => k.value === kind).hint;

  useEffect(() => {
    const dlg = ref.current;
    if (open && !dlg.open) {
      setKind(initialKind);
      setError("");
      dlg.showModal();
    }
    if (!open && dlg.open) dlg.close();
  }, [open, initialKind]);

  async function submit(e) {
    e.preventDefault();
    try {
      if (!me.name) await updateMe({ name });
      const post = await createPost({ kind, title: kind === "propuesta" ? title : "", text, placeId });
      setTitle("");
      setText("");
      setPlaceId("");
      onPublished(post);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <dialog ref={ref} className="composer" aria-labelledby="composer-title" onClose={onClose} onClick={e => e.target === ref.current && onClose()}>
      <form onSubmit={submit}>
        <header>
          <h2 id="composer-title">¿Qué quieres hacer?</h2>
          <button type="button" className="icon-btn" aria-label="Cerrar sin publicar" onClick={onClose}>
            <Icon name="close" />
          </button>
        </header>

        <div className="composer-body">
          <fieldset className="choices">
            <legend className="sr-only">Tipo de publicación</legend>
            {COMPOSE_KINDS.map(k => (
              <label key={k.value} style={{ "--kc": KINDS[k.value].color }}>
                <input type="radio" name="kind" value={k.value} checked={kind === k.value} onChange={() => setKind(k.value)} />
                <span>
                  <Icon name={KINDS[k.value].icon} />
                  <b>{k.title}</b>
                </span>
              </label>
            ))}
          </fieldset>
          <p className="choice-hint">{hint}</p>

          {me && !me.name && (
            <label className="field">
              <span>Tu nombre</span>
              <input className="input" value={name} onChange={e => setName(e.target.value)} maxLength={MAX_NAME} autoComplete="name" required />
              <small>Así te verán tus vecinos. Solo te lo pedimos esta vez.</small>
            </label>
          )}

          {kind === "propuesta" && (
            <label className="field">
              <span>Título de la propuesta</span>
              <input className="input" value={title} onChange={e => setTitle(e.target.value)} maxLength={90} required />
            </label>
          )}

          <label className="field">
            <span>Escribe tu mensaje</span>
            <textarea className="input" rows={4} value={text} onChange={e => setText(e.target.value)} maxLength={MAX_TEXT} required />
            <small className="counter">{text.length} de {MAX_TEXT}</small>
          </label>

          <label className="field">
            <span>¿Dónde? <small>(si quieres)</small></span>
            <select className="input" value={placeId} onChange={e => setPlaceId(e.target.value)}>
              <option value="">Sin lugar concreto</option>
              {PLACES.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>

          {error && <p className="form-error" role="alert">{error}</p>}
        </div>

        <footer>
          <button type="button" className="btn btn-ghost" onClick={onClose}><span className="txt">Cancelar</span></button>
          <button type="submit" className="btn btn-primary"><span className="txt">Publicar</span></button>
        </footer>
      </form>
    </dialog>
  );
}
