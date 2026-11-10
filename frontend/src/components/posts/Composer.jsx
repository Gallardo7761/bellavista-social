import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon.jsx";
import ActAsSelect, { useActingAccounts } from "@/components/ui/ActAsSelect.jsx";
import PhotoPicker from "@/components/ui/PhotoPicker.jsx";
import PlaceSelect from "@/components/ui/PlaceSelect.jsx";
import { createPost } from "@/api/index.js";
import { COMPOSE_KINDS, KINDS, MAX_TEXT } from "@/data/kinds.js";
import "./Composer.css";

export default function Composer({ open, initialKind, onClose, onPublished }) {
  const ref = useRef(null);
  const { find } = useActingAccounts();
  const [kind, setKind] = useState(initialKind);
  const [as, setAs] = useState("");
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [placeId, setPlaceId] = useState("");
  const [photos, setPhotos] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const author = find(as);
  const kinds = COMPOSE_KINDS.filter(k => !k.onlyFor || (author && k.onlyFor.includes(author.type)));
  const current = kinds.some(k => k.value === kind) ? kind : "vecinal";
  const hint = COMPOSE_KINDS.find(k => k.value === current).hint;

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
    setBusy(true);
    setError("");
    try {
      const post = await createPost({
        kind: current,
        title: current === "propuesta" ? title : "",
        text,
        placeId,
        photoIds: photos.map(p => p.id),
        as: as || undefined,
      });
      setTitle("");
      setText("");
      setPlaceId("");
      setPhotos([]);
      onPublished(post);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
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
          <ActAsSelect value={as} onChange={setAs} label="Publicar como" />

          <fieldset className="choices">
            <legend className="sr-only">Tipo de publicación</legend>
            {kinds.map(k => (
              <label key={k.value} style={{ "--kc": KINDS[k.value].color }}>
                <input type="radio" name="kind" value={k.value} checked={current === k.value} onChange={() => setKind(k.value)} />
                <span>
                  <Icon name={KINDS[k.value].icon} />
                  <b>{k.title}</b>
                </span>
              </label>
            ))}
          </fieldset>
          <p className="choice-hint">{hint}</p>

          {current === "propuesta" && (
            <label className="field">
              <span>Título de la propuesta</span>
              <input className="input" value={title} onChange={e => setTitle(e.target.value)} maxLength={120} required />
            </label>
          )}

          <label className="field">
            <span>Escribe tu mensaje</span>
            <textarea className="input" rows={4} value={text} onChange={e => setText(e.target.value)} maxLength={MAX_TEXT} required />
            <small className="counter">{text.length} de {MAX_TEXT}</small>
          </label>

          <PlaceSelect value={placeId} onChange={setPlaceId} />
          <PhotoPicker photos={photos} onChange={setPhotos} onError={setError} />

          {error && <p className="form-error" role="alert">{error}</p>}
        </div>

        <footer>
          <button type="button" className="btn btn-ghost" onClick={onClose}><span className="txt">Cancelar</span></button>
          <button type="submit" className="btn btn-primary" disabled={busy}><span className="txt">{busy ? "Publicando…" : "Publicar"}</span></button>
        </footer>
      </form>
    </dialog>
  );
}
