import { Icon } from "@/components/ui/Icon.jsx";
import { COMMITMENTS } from "@/data/legal.js";
import "./Commitments.css";

export default function Commitments({ title = "Lo primero, nuestros compromisos", link = true }) {
  return (
    <section className="card pad commitments" aria-labelledby="compromisos">
      <h2 id="compromisos"><Icon name="shield" /><span className="txt">{title}</span></h2>
      <ul>
        {COMMITMENTS.map(c => (
          <li key={c}><Icon name="tick" /><span className="txt">{c}</span></li>
        ))}
      </ul>
      {link && <a className="link" href="#/privacidad">Lee la política de privacidad</a>}
    </section>
  );
}
