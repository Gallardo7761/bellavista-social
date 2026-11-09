import { listEvents, toggleSaveEvent } from "@/api/index.js";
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

function monthLabel(iso) {
  const d = toDate(iso);
  const m = `${MONTHS_LONG[d.getMonth()]} de ${d.getFullYear()}`;
  return m[0].toUpperCase() + m.slice(1);
}

export default function Agenda() {
  const { data: events = [], loading } = useData(listEvents);

  function save(e) {
    toggleSaveEvent(e.id).then(saved => toast(saved ? "Guardada en tus actividades" : "Quitada de tus actividades"), toastError);
  }

  return (
    <>
      <header className="page-head">
        <h1>Agenda del barrio</h1>
        <p>Actividades vecinales, cultura, cofradías, deporte y reuniones del Distrito.</p>
      </header>

      {loading && <Loading />}
      {!loading && events.length === 0 && (
        <EmptyState icon="calendar" title="No hay actividades programadas" text="Cuando las asociaciones o el Distrito publiquen actividades, aparecerán aquí." />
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
                <p>{longDate(e.date)}, a las {e.time}</p>
                <p>Organiza: {e.organizer.name}</p>
                <PlaceLink id={e.placeId} />
              </div>
              <button className="btn" aria-pressed={e.saved} onClick={() => save(e)}>
                <Icon name="star" filled={e.saved} />
                <span className="txt">{e.saved ? "Guardada" : "Me interesa"}</span>
              </button>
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
