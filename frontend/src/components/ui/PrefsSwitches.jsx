import { usePrefs } from "@/lib/prefs.js";
import "./PrefsSwitches.css";

export default function PrefsSwitches({ className = "" }) {
  const prefs = usePrefs();
  return (
    <div className={`settings ${className}`}>
      <button role="switch" aria-checked={prefs.large} onClick={prefs.toggleSize}>
        <span><b>Letra grande</b><small>Todo el texto de la web se ve más grande</small></span>
        <i aria-hidden="true" />
      </button>
      <button role="switch" aria-checked={prefs.dark} onClick={prefs.toggleTheme}>
        <span><b>Modo oscuro</b><small>Fondo oscuro, más cómodo de noche</small></span>
        <i aria-hidden="true" />
      </button>
    </div>
  );
}
