import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon.jsx";
import { reportContent } from "@/api/index.js";
import { REPORT_REASONS } from "@/data/reports.js";
import { REPORT_EVENT } from "@/lib/report.js";
import { toast } from "@/lib/toast.js";
import "@/components/posts/Composer.css";
import "./ReportDialog.css";

const TITLES = {
  POST: "Denunciar publicación",
  COMMENT: "Denunciar comentario",
  EVENT: "Denunciar actividad",
  ACCOUNT: "Denunciar cuenta",
};

export default function ReportDialog() {
  const ref = useRef(null);
  const [target, setTarget] = useState(null);
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    function open(e) {
      setTarget(e.detail);
      setReason("");
      setDetails("");
      setError("");
      ref.current.showModal();
    }
    window.addEventListener(REPORT_EVENT, open);
    return () => window.removeEventListener(REPORT_EVENT, open);
  }, []);

  const close = () => ref.current.close();

  async function submit(e) {
    e.preventDefault();
    try {
      await reportContent({ ...target, reason, details });
      close();
      toast("Gracias. Lo revisaremos lo antes posible");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <dialog ref={ref} className="composer report-dialog" aria-labelledby="report-title" onClick={e => e.target === ref.current && close()}>
      <form onSubmit={submit}>
        <header>
          <h2 id="report-title">{TITLES[target?.type] || "Denunciar"}</h2>
          <button type="button" className="icon-btn" aria-label="Cerrar sin denunciar" onClick={close}>
            <Icon name="close" />
          </button>
        </header>

        <div className="composer-body">
          <fieldset className="reasons">
            <legend>¿Qué pasa?</legend>
            {REPORT_REASONS.map(r => (
              <label key={r.value}>
                <input type="radio" name="reason" value={r.value} checked={reason === r.value} onChange={() => setReason(r.value)} required />
                <span className="txt">{r.label}</span>
              </label>
            ))}
          </fieldset>

          <label className="field">
            <span>Cuéntanos algo más <small>(si quieres)</small></span>
            <textarea className="input" rows={3} value={details} onChange={e => setDetails(e.target.value)} maxLength={500} />
          </label>

          <p className="choice-hint">Lo revisarán los moderadores según las <a href="#/normas" onClick={close}>normas de la comunidad</a>. Quien lo publicó no sabrá quién lo ha denunciado.</p>

          {error && <p className="form-error" role="alert">{error}</p>}
        </div>

        <footer>
          <button type="button" className="btn btn-ghost" onClick={close}><span className="txt">Cancelar</span></button>
          <button type="submit" className="btn btn-primary" disabled={!reason}><Icon name="flag" /><span className="txt">Enviar denuncia</span></button>
        </footer>
      </form>
    </dialog>
  );
}
