import { useState } from "react";
import { createEvent } from "@/api/index.js";
import { Icon } from "@/components/ui/Icon.jsx";
import ActAsSelect from "@/components/ui/ActAsSelect.jsx";
import EmptyState from "@/components/ui/EmptyState.jsx";
import PlaceSelect from "@/components/ui/PlaceSelect.jsx";
import { isoDay } from "@/lib/dates.js";
import { go } from "@/lib/router.js";
import { toast } from "@/lib/toast.js";
import { useSession } from "@/lib/useSession.js";
import "./NuevaActividad.css";

const REPEATS = [
  ["", "No, es un solo día"],
  ["semanal", "Cada semana"],
  ["quincenal", "Cada dos semanas"],
  ["mensual", "Cada mes, el mismo día"],
];

export default function NuevaActividad() {
  const session = useSession();
  const [form, setForm] = useState({ as: "", title: "", desc: "", date: "", time: "", endTime: "", placeId: "", repeat: "", repeatUntil: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = key => value => setForm(f => ({ ...f, [key]: value }));
  const field = key => ({ value: form[key], onChange: e => set(key)(e.target.value) });

  if (!session) {
    return (
      <EmptyState
        icon="calendar"
        title="Entra para crear actividades"
        text="No hace falta contraseña: con tu cuenta de Google o con un enlace al correo."
        action={<a className="btn btn-primary" href="#/entrar"><span className="txt">Entrar</span></a>}
      />
    );
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await createEvent({ ...form, as: form.as || undefined });
      toast("Actividad publicada en la agenda");
      go("agenda");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <a className="back" href="#/agenda"><Icon name="back" />Volver a la agenda</a>
      <header className="page-head">
        <h1>Nueva actividad</h1>
        <p>Aparecerá en la agenda del barrio y en el mapa, si eliges un lugar.</p>
      </header>
      <form className="card pad activity-form" onSubmit={submit}>
        <ActAsSelect value={form.as} onChange={set("as")} label="Organiza" />
        <label className="field">
          <span>Título</span>
          <input className="input" maxLength={100} required {...field("title")} />
        </label>
        <label className="field">
          <span>Descripción <small>(si quieres)</small></span>
          <textarea className="input" rows={3} maxLength={1000} {...field("desc")} />
        </label>
        <div className="activity-when">
          <label className="field">
            <span>Día</span>
            <input className="input" type="date" min={isoDay()} required {...field("date")} />
          </label>
          <label className="field">
            <span>Empieza</span>
            <input className="input" type="time" required {...field("time")} />
          </label>
          <label className="field">
            <span>Termina <small>(si quieres)</small></span>
            <input className="input" type="time" {...field("endTime")} />
          </label>
        </div>
        <PlaceSelect value={form.placeId} onChange={set("placeId")} />
        <label className="field">
          <span>¿Se repite?</span>
          <select className="input" {...field("repeat")}>
            {REPEATS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        {form.repeat && (
          <label className="field">
            <span>Hasta <small>(si lo dejas vacío, se repite siempre)</small></span>
            <input className="input" type="date" min={form.date || isoDay()} {...field("repeatUntil")} />
          </label>
        )}
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="btn btn-primary" disabled={busy}><span className="txt">{busy ? "Publicando…" : "Publicar actividad"}</span></button>
      </form>
    </>
  );
}
