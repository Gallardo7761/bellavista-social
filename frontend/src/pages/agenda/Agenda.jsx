import { deleteEvent, listEvents, toggleSaveEvent } from "@/api/index.js";
import { Icon } from "@/components/ui/Icon.jsx";
import DateChip from "@/components/ui/DateChip.jsx";
import EmptyState from "@/components/ui/EmptyState.jsx";
import Loading from "@/components/ui/Loading.jsx";
import PlaceLink from "@/components/ui/PlaceLink.jsx";
import { YEARLY } from "@/data/barrio.js";
import { useData } from "@/lib/useData.js";
import { toast, toastError } from "@/lib/toast.js";
import { longDate, toDate, MONTHS_LONG } from "@/lib/dates.js";
import "./Agenda.css";

const REPEAT_LABELS = { semanal: "Cada semana", quincenal: "Cada dos semanas", mensual: "Cada mes" };

function monthLabel(iso) {
  const d = toDate(iso);
  const m = `${MONTHS_LONG[d.getMonth()]} de ${d.getFullYear()}`;
  return m[0].toUpperCase() + m.slice(1);
}

export default function Agenda() {
  const { data: events = [], loading } = useData(listEvents);

  function save(e) {
    toggleSaveEvent(e).then(saved => toast(saved ? "Te avisaremos si se cancela" : "Ya no te interesa"), toastError);
  }

  function cancel(e) {
    const all = e.repeat ? " Se cancelarán todas sus fechas." : "";
    if (!confirm(`¿Cancelar «${e.title}»?${all} Avisaremos por correo a quien le interesaba.`)) return;
    deleteEvent(e.eventId).then(() => toast("Actividad cancelada"), toastError);
  }

  return (
    <>
      <header className="page-head">
        <h1>Agenda del barrio</h1>
        <p>Actividades vecinales, cultura, cofradías, deporte y reuniones del barrio.</p>
        <a className="btn btn-primary agenda-new" href="#/nueva-actividad"><Icon name="plus" /><span className="txt">Crear actividad</span></a>
      </header>

      {loading && <Loading />}
      {!loading && events.length === 0 && (
        <EmptyState icon="calendar" title="No hay actividades programadas" text="Cuando las asociaciones y entidades publiquen actividades, aparecerán aquí." />
      )}

      {events.map((e, i) => {
        const month = monthLabel(e.date);
        const showMonth = i === 0 || monthLabel(events[i - 1].date) !== month;
        return (
          <div key={e.id}>
            {showMonth && <h2 className="month">{month}</h2>}
            <article className="card event-row">
              <DateChip iso={e.date} />
              <div className="event-info">
                <h3>{e.title}</h3>
                <p>{longDate(e.date)}, {e.endTime ? `de ${e.time} a ${e.endTime}` : `a las ${e.time}`}</p>
                {e.repeat && <p className="event-repeat"><Icon name="repeat" /><span>{REPEAT_LABELS[e.repeat]}</span></p>}
                <p>Organiza: {e.organizer.name}</p>
                {e.desc && <p className="event-desc">{e.desc}</p>}
                <PlaceLink id={e.placeId} />
              </div>
              <div className="event-buttons">
                <button className="btn" aria-pressed={e.saved} onClick={() => save(e)}>
                  <Icon name="star" filled={e.saved} />
                  <span className="txt">{e.saved ? "Te interesa" : "Me interesa"}</span>
                </button>
                {e.mine && (
                  <button className="btn btn-ghost" onClick={() => cancel(e)}>
                    <span className="txt">Cancelar</span>
                  </button>
                )}
              </div>
            </article>
          </div>
        );
      })}

      <h2 className="section-label">Todos los años en Bellavista</h2>
      <div className="card yearly">
        {YEARLY.map(y => (
          <div key={y.title} className="yearly-row">
            <span className="yearly-month">{y.month}</span>
            <div>
              <h3>{y.title}</h3>
              <p>{y.text}</p>
              <PlaceLink id={y.placeId} />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
