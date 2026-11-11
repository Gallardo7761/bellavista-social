import { useEffect, useRef } from "react";
import { Icon } from "@/components/ui/Icon.jsx";
import Avatar from "@/components/ui/Avatar.jsx";
import PrefsSwitches from "@/components/ui/PrefsSwitches.jsx";
import { getMe } from "@/api/index.js";
import { useData } from "@/lib/useData.js";
import { usePopover } from "@/lib/usePopover.js";
import { go } from "@/lib/router.js";
import { NAV } from "@/routes.js";
import { useSession } from "@/lib/useSession.js";
import "./TopBar.css";

export default function TopBar({ section }) {
  const { data: me } = useData(getMe);
  const session = useSession();
  const searchPop = usePopover();
  const prefsPop = usePopover();
  const searchInput = useRef(null);
  const { show: showSearch } = searchPop;

  useEffect(() => {
    if (searchPop.open) searchInput.current.focus();
  }, [searchPop.open]);

  useEffect(() => {
    function onKey(e) {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target;
      if (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName) || t.closest("dialog[open]")) return;
      e.preventDefault();
      showSearch();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showSearch]);

  function search(e) {
    e.preventDefault();
    const q = new FormData(e.target).get("q").trim();
    go(q ? `buscar?q=${encodeURIComponent(q)}` : "buscar");
    e.target.reset();
    searchPop.hide();
  }

  return (
    <header className="topbar">
      <div className="topbar-left">
        <a href="#/inicio" className="brand" aria-label="Bellavista, ir al inicio">
          <span className="brand-mark" aria-hidden="true"><img src={"/logo.webp"} /></span>
          <div style={{ display: "flex", gap: 4 }}>
            <span className="brand-text txt">bellavista</span>
            <span className="brand-beta txt">beta</span>
          </div>
        </a>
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
        <button ref={searchPop.button} className="round-btn search-btn" aria-expanded={searchPop.open} aria-controls="search-bar" aria-keyshortcuts="/" aria-label="Buscar en Bellavista" onClick={searchPop.toggle}>
          <Icon name="search" />
          <span className="search-btn-text txt" aria-hidden="true">Buscar</span>
          <kbd className="search-kbd" aria-hidden="true">/</kbd>
        </button>
        <button ref={prefsPop.button} className="round-btn prefs-btn" aria-expanded={prefsPop.open} aria-controls="prefs-panel" aria-label="Ajustes" onClick={prefsPop.toggle}>
          <Icon name="settings" />
          <span className="prefs-label txt" aria-hidden="true">Ajustes</span>
        </button>
        {session ? (
          <a className="me-btn" href="#/perfil" aria-label="Tu perfil">
            <Avatar acc={me} size="sm" />
          </a>
        ) : (
          <a className="btn btn-primary enter-btn" href="#/entrar"><span className="txt">Entrar</span></a>
        )}
      </div>
      {searchPop.open && (
        <div id="search-bar" ref={searchPop.panel} className="search-float">
          <form className="search" role="search" onSubmit={search}>
            <Icon name="search" />
            <input ref={searchInput} type="search" name="q" placeholder="Busca publicaciones, actividades, lugares…" aria-label="Buscar en Bellavista" enterKeyHint="search" />
            <button type="submit" className="search-submit"><span className="txt">Buscar</span></button>
            <button type="button" className="icon-btn search-close" aria-label="Cerrar búsqueda" onClick={searchPop.close}>
              <Icon name="close" />
            </button>
          </form>
        </div>
      )}
      {prefsPop.open && (
        <section id="prefs-panel" ref={prefsPop.panel} className="prefs-panel" aria-labelledby="prefs-title">
          <h2 id="prefs-title">Ajustes</h2>
          <PrefsSwitches />
          <p>Se guardan en este dispositivo, sin necesidad de entrar.</p>
        </section>
      )}
    </header>
  );
}
