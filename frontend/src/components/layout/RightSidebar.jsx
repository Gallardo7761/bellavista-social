import Avatar from "@/components/ui/Avatar.jsx";
import DateChip from "@/components/ui/DateChip.jsx";
import { listEvents, listDirectory } from "@/api/index.js";
import { YEARLY } from "@/data/barrio.js";
import { useData } from "@/lib/useData.js";
import { longDate } from "@/lib/dates.js";
import "./RightSidebar.css";

export default function RightSidebar() {
  const { data: events = [] } = useData(listEvents);
  const { data: directory = [] } = useData(listDirectory);
  const upcoming = events.slice(0, 3);

  return (
    <aside className="right-side" aria-label="Destacados">
      <section>
        <h2 className="side-title">Próximas actividades</h2>
        {upcoming.length === 0 && <p className="side-empty">No hay actividades programadas.</p>}
        {upcoming.map(e => (
          <a key={e.id} className="ev-mini" href="#/agenda">
            <DateChip iso={e.date} />
            <div>
              <strong>{e.title}</strong>
              <small>{longDate(e.date)}, {e.time}</small>
            </div>
          </a>
        ))}
        <a className="link" href="#/agenda">Ver la agenda</a>
      </section>

      <section>
        <h2 className="side-title">Fiestas del barrio</h2>
        {YEARLY.map(y => (
          <div key={y.title} className="yearly-mini">
            <small>{y.month}</small>
            <strong>{y.title}</strong>
          </div>
        ))}
      </section>

      {directory.length > 0 && (
        <section>
          <h2 className="side-title">Entidades del barrio</h2>
          {directory.slice(0, 6).map(d => (
            <div key={d.id} className="contact">
              <Avatar acc={d} size="sm" />
              <span>{d.name}</span>
            </div>
          ))}
          <a className="link" href="#/barrio">Ver todas</a>
        </section>
      )}
    </aside>
  );
}
