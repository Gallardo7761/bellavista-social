import { useCallback, useEffect, useState } from "react";
import { Icon } from "@/components/ui/Icon.jsx";
import EmptyState from "@/components/ui/EmptyState.jsx";
import FilterBar from "@/components/ui/FilterBar.jsx";
import Loading from "@/components/ui/Loading.jsx";
import { REPORT_REASONS } from "@/data/reports.js";
import { fullDate, timeAgo } from "@/lib/dates.js";
import { api } from "@/lib/session.js";
import { useSession } from "@/lib/useSession.js";
import { plural } from "@/lib/text.js";
import { toast, toastError } from "@/lib/toast.js";
import "./Moderacion.css";

const TABS = [
  ["denuncias", "Denuncias"],
  ["silenciadas", "Cuentas silenciadas"],
];

const TYPES = { POST: "Publicación", COMMENT: "Comentario", EVENT: "Actividad", ACCOUNT: "Cuenta" };
const REASONS = Object.fromEntries(REPORT_REASONS.map(r => [r.value, r.label]));
const DURATIONS = [
  ["1", "Un día"],
  ["7", "Una semana"],
  ["30", "Un mes"],
  ["", "Para siempre"],
];

function useRemote(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const reload = useCallback(() => {
    api("GET", path).then(setData, err => setError(err.message));
  }, [path]);
  useEffect(reload, [reload]);
  return { data, error, reload };
}

async function act(request, message, reload) {
  try {
    await request();
    toast(message);
    reload();
  } catch (err) {
    toastError(err);
  }
}

function SilenceForm({ content, onDone, onCancel }) {
  const [days, setDays] = useState("7");
  const [reason, setReason] = useState("");

  function submit(e) {
    e.preventDefault();
    act(
      () => api("PUT", `/moderation/accounts/${content.authorId}/suspension`, { days: days ? Number(days) : null, reason }),
      days ? "Cuenta silenciada" : "Cuenta bloqueada",
      onDone,
    );
  }

  return (
    <form className="silence" onSubmit={submit}>
      <label className="field">
        <span>Silenciar a {content.authorName}</span>
        <select className="input" value={days} onChange={e => setDays(e.target.value)}>
          {DURATIONS.map(([value, label]) => <option key={label} value={value}>{label}</option>)}
        </select>
        <small>Mientras dure, no podrá publicar, comentar ni reaccionar. Podrá seguir leyendo.</small>
      </label>
      <label className="field">
        <span>Motivo <small>(se le muestra si intenta escribir)</small></span>
        <textarea className="input" rows={2} maxLength={500} value={reason} onChange={e => setReason(e.target.value)} />
      </label>
      <div className="mod-actions">
        <button className="btn btn-primary"><span className="txt">{days ? "Silenciar" : "Bloquear"}</span></button>
        <button type="button" className="btn btn-ghost" onClick={onCancel}><span className="txt">Cancelar</span></button>
      </div>
    </form>
  );
}

function QueueItem({ item, reload }) {
  const [silencing, setSilencing] = useState(false);
  const content = item.content;
  const target = `/moderation/content/${item.targetType}/${item.targetId}`;
  const reports = `/moderation/reports/${item.targetType}/${item.targetId}`;
  const isContent = content && item.targetType !== "ACCOUNT";

  function remove() {
    if (!confirm("¿Borrar este contenido? Se podrá restaurar durante 30 días.")) return;
    act(() => api("PUT", `${target}/deleted`), "Borrado", reload);
  }

  return (
    <li className="card pad mod-item">
      <header className="mod-head">
        <span className="mod-type">{TYPES[item.targetType]}</span>
        {content?.hidden && <span className="mod-flag">Oculto</span>}
        {content?.deleted && <span className="mod-flag mod-danger">Borrado</span>}
        <span className="mod-count">{plural(item.reports, "denuncia", "denuncias")}</span>
      </header>

      {content ? (
        <blockquote className="mod-content">
          {content.title && <b>{content.title}</b>}
          {content.text && <p>{content.text}</p>}
          <small>{item.targetType === "ACCOUNT" ? "Cuenta creada" : `De ${content.authorName},`} el {fullDate(content.createdAt)}</small>
        </blockquote>
      ) : (
        <p className="mod-gone">Ya no existe: su autor borró la cuenta o se borró del todo.</p>
      )}

      <ul className="mod-reasons">
        {item.items.map(r => (
          <li key={r.id}>
            <b>{REASONS[r.reason] || r.reason}</b>
            {r.details && <span> · «{r.details}»</span>}
            <small> · {timeAgo(Date.parse(r.createdAt))}</small>
          </li>
        ))}
      </ul>

      <div className="mod-actions">
        {isContent && (content.hidden
          ? <button className="btn" onClick={() => act(() => api("DELETE", `${target}/hidden`), "Vuelve a estar visible", reload)}><Icon name="check" /><span className="txt">Mostrar</span></button>
          : <button className="btn" onClick={() => act(() => api("PUT", `${target}/hidden`), "Ocultado", reload)}><Icon name="close" /><span className="txt">Ocultar</span></button>)}
        {isContent && (content.deleted
          ? <button className="btn" onClick={() => act(() => api("DELETE", `${target}/deleted`), "Restaurado", reload)}><span className="txt">Restaurar</span></button>
          : <button className="btn mod-danger-btn" onClick={remove}><Icon name="trash" /><span className="txt">Borrar</span></button>)}
        {content && (
          <button className="btn" aria-expanded={silencing} onClick={() => setSilencing(s => !s)}>
            <Icon name="flag" /><span className="txt">Silenciar</span>
          </button>
        )}
        <button className="btn btn-primary" onClick={() => act(() => api("PUT", reports, { status: "RESOLVED" }), "Denuncias resueltas", reload)}>
          <Icon name="tick" /><span className="txt">Resuelto</span>
        </button>
        <button className="btn btn-ghost" onClick={() => act(() => api("PUT", reports, { status: "DISMISSED" }), "Denuncias descartadas", reload)}>
          <span className="txt">Descartar</span>
        </button>
      </div>

      {silencing && <SilenceForm content={content} onDone={() => { setSilencing(false); reload(); }} onCancel={() => setSilencing(false)} />}
    </li>
  );
}

function Queue() {
  const { data, error, reload } = useRemote("/moderation/queue");
  if (error) return <p className="form-error" role="alert">{error}</p>;
  if (!data) return <Loading />;
  if (data.length === 0) {
    return <EmptyState icon="tick" title="No hay denuncias pendientes" text="Cuando alguien denuncie algo, aparecerá aquí. Lo más denunciado sale primero." />;
  }
  return (
    <>
      <p className="mod-help">Lo que recibe varias denuncias se oculta solo hasta que lo revises. «Resuelto» cierra las denuncias porque has actuado; «Descartar», porque no había nada que hacer.</p>
      <ul className="mod-list">
        {data.map(item => <QueueItem key={`${item.targetType}-${item.targetId}`} item={item} reload={reload} />)}
      </ul>
    </>
  );
}

function Suspensions() {
  const { data, error, reload } = useRemote("/moderation/suspensions");
  if (error) return <p className="form-error" role="alert">{error}</p>;
  if (!data) return <Loading />;
  if (data.length === 0) {
    return <EmptyState icon="people" title="No hay cuentas silenciadas" text="Las cuentas que silencies desde una denuncia aparecerán aquí." />;
  }
  return (
    <ul className="mod-list">
      {data.map(s => (
        <li key={s.accountId} className="card pad mod-item">
          <header className="mod-head">
            <b>{s.name}</b>
            <span className={`mod-flag ${s.permanent ? "mod-danger" : ""}`}>{s.permanent ? "Bloqueada" : `Hasta el ${fullDate(s.until)}`}</span>
          </header>
          {s.reason && <p className="mod-reason">{s.reason}</p>}
          <div className="mod-actions">
            <button className="btn" onClick={() => act(() => api("DELETE", `/moderation/accounts/${s.accountId}/suspension`), "Ya puede volver a escribir", reload)}>
              <span className="txt">Quitar el silencio</span>
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function Moderacion() {
  const session = useSession();
  const [tab, setTab] = useState("denuncias");

  if (!session) {
    return (
      <EmptyState
        icon="shield"
        title="Zona de moderación"
        text="Entra con una cuenta de moderación para revisar las denuncias."
        action={<a className="btn btn-primary" href="#/entrar"><span className="txt">Entrar</span></a>}
      />
    );
  }
  if (session.user.role !== "ADMIN") {
    return <EmptyState icon="shield" title="Solo para moderadores" text="Tu cuenta no tiene permiso para moderar." />;
  }

  return (
    <>
      <header className="page-head">
        <h1>Moderación</h1>
        <p>Denuncias pendientes y cuentas silenciadas.</p>
      </header>
      <FilterBar options={TABS} value={tab} onChange={setTab} label="Qué revisar" />
      {tab === "denuncias" ? <Queue /> : <Suspensions />}
    </>
  );
}
