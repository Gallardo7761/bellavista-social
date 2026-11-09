import { HISTORY } from "@/data/barrio.js";
import "./Historia.css";

export default function Historia() {
  return (
    <>
      <header className="page-head">
        <h1>Historia de Bellavista</h1>
        <p>De parcelación al sur del Guadaíra a barrio con voz propia. Cien años en siete momentos.</p>
      </header>
      <ol className="card pad timeline">
        {HISTORY.map(h => (
          <li key={h.year} className="tl-item">
            <div className="year">{h.year}</div>
            <h3>{h.title}</h3>
            <p>{h.text}</p>
          </li>
        ))}
      </ol>
    </>
  );
}
