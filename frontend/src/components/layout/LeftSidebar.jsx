import { Icon } from "@/components/ui/Icon.jsx";
import Avatar from "@/components/ui/Avatar.jsx";
import { getMe } from "@/api/index.js";
import { useData } from "@/lib/useData.js";
import "./LeftSidebar.css";

const LINKS = [
  { href: "#/mapa", icon: "map", color: "#2E7D32", label: "Mapa del barrio" },
  { href: "#/historia", icon: "book", color: "#7A3FB0", label: "Historia de Bellavista" },
  { href: "#/proyecto", icon: "info", color: "#5F6B7A", label: "Sobre este proyecto" },
];

export default function LeftSidebar({ onCompose }) {
  const { data: me } = useData(getMe);
  return (
    <aside className="left-side" aria-label="Accesos directos">
      {me && (
        <a className="side-item" href="#/perfil">
          <Avatar acc={{ ...me, name: me.name || "Tú" }} size="sm" />
          <span className="txt">{me.name || "Tu perfil de vecino"}</span>
        </a>
      )}
      <button className="side-item" onClick={() => onCompose("incidencia")}>
        <span className="side-ico" style={{ "--ic": "#B91C1C" }}><Icon name="alert" /></span>
        <span className="txt">Avisar de un problema</span>
      </button>
      <button className="side-item" onClick={() => onCompose("propuesta")}>
        <span className="side-ico" style={{ "--ic": "#A16207" }}><Icon name="lightbulb" /></span>
        <span className="txt">Proponer una mejora</span>
      </button>
      {LINKS.map(l => (
        <a key={l.href} className="side-item" href={l.href}>
          <span className="side-ico" style={{ "--ic": l.color }}><Icon name={l.icon} /></span>
          <span className="txt">{l.label}</span>
        </a>
      ))}
    </aside>
  );
}
