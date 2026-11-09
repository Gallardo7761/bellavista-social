import { Icon } from "@/components/ui/Icon.jsx";
import Avatar from "@/components/ui/Avatar.jsx";
import { getMe } from "@/api/index.js";
import { useData } from "@/lib/useData.js";
import { usePrefs } from "@/lib/prefs.js";
import { go } from "@/lib/router.js";
import { toast } from "@/lib/toast.js";
import { NAV } from "@/routes.js";
import "./TopBar.css";

export default function TopBar({ section }) {
  const prefs = usePrefs();
  const { data: me } = useData(getMe);

  function toggleSize() {
    prefs.toggleSize();
    toast(prefs.large ? "Letra normal" : "Letra grande activada");
  }

  function toggleTheme() {
    prefs.toggleTheme();
    toast(prefs.dark ? "Modo claro activado" : "Modo oscuro activado");
  }

  function search(e) {
    e.preventDefault();
    const q = new FormData(e.target).get("q").trim();
    go(q ? `buscar?q=${encodeURIComponent(q)}` : "buscar");
    e.target.reset();
  }

  return (
    <header className="topbar">
      <div className="topbar-left">
        <a href="#/inicio" className="brand" aria-label="Bellavista, ir al inicio">
          <span className="brand-mark" aria-hidden="true"><span>b</span></span>
          <span className="brand-text txt">bellavista<span className="brand-tld">.social</span></span>
        </a>
        <form className="search" role="search" onSubmit={search}>
          <Icon name="search" />
          <input type="search" name="q" placeholder="Buscar" aria-label="Buscar en Bellavista" />
        </form>
      </div>
      <nav className="tabs" aria-label="Menú principal">
        {NAV.map(r => (
          <a key={r.id} href={`#/${r.id}`} aria-current={section === r.id ? "page" : undefined}>
            <Icon name={r.nav.icon} />
            <span className="txt">{r.nav.label}</span>
          </a>
        ))}
      </nav>
      <div className="topbar-right">
        <a className="round-btn search-link" href="#/buscar" aria-label="Buscar">
          <Icon name="search" />
        </a>
        <button className="round-btn" aria-pressed={prefs.large} onClick={toggleSize}>
          <span className="size-glyph txt" aria-hidden="true"><small>A</small>A</span>
          <span className="round-label txt">{prefs.large ? "Letra normal" : "Letra grande"}</span>
        </button>
        <button className="round-btn theme-btn" onClick={toggleTheme}>
          <Icon name={prefs.dark ? "sun" : "moon"} />
          <span className="round-label txt">{prefs.dark ? "Modo claro" : "Modo oscuro"}</span>
        </button>
        <a className="me-btn" href="#/perfil" aria-label="Tu perfil">
          {me && <Avatar acc={{ ...me, name: me.name || "Tú" }} size="sm" />}
        </a>
      </div>
    </header>
  );
}
