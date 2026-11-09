import { Icon } from "@/components/ui/Icon.jsx";
import { NAV } from "@/routes.js";
import "./BottomNav.css";

export default function BottomNav({ section }) {
  return (
    <nav className="bottom-nav" aria-label="Menú principal">
      {NAV.map(r => (
        <a key={r.id} href={`#/${r.id}`} aria-current={section === r.id ? "page" : undefined}>
          <Icon name={r.nav.icon} />
          <span className="txt">{r.nav.label}</span>
        </a>
      ))}
    </nav>
  );
}
