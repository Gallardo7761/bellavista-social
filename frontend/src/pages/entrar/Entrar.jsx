import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon.jsx";
import Commitments from "@/components/ui/Commitments.jsx";
import { go } from "@/lib/router.js";
import { consumeGoogleReturn, googleEnabled, requestEmailLink, signInWithGoogle, signOut, startGoogle, verifyEmailLink } from "@/lib/session.js";
import { useSession } from "@/lib/useSession.js";
import { toast } from "@/lib/toast.js";
import "./Entrar.css";

const handled = new Set();

function welcome(result) {
  toast(result.newUser ? "Ya tienes cuenta. Revisa cómo te verán los vecinos" : "Has entrado");
  go(result.newUser ? "perfil" : "inicio");
}

export default function Entrar({ params }) {
  const session = useSession();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const input = useRef(null);
  const linkToken = params.get("enlace");

  useEffect(() => {
    const google = consumeGoogleReturn();
    if (google?.error) setError(google.error);
    if (google?.idToken) {
      setBusy(true);
      signInWithGoogle(google.idToken).then(welcome, err => setError(err.message)).finally(() => setBusy(false));
    }
  }, []);

  useEffect(() => {
    if (!linkToken || handled.has(linkToken)) return;
    handled.add(linkToken);
    setBusy(true);
    verifyEmailLink(linkToken).then(welcome, err => setError(err.message)).finally(() => setBusy(false));
  }, [linkToken]);

  async function sendLink(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await requestEmailLink(email);
      setSent(email.trim());
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (session) {
    return (
      <>
        <header className="page-head">
          <h1>Ya has entrado</h1>
          <p>Estás usando Bellavista como {session.user.email}.</p>
        </header>
        <div className="card pad entrar">
          <a className="btn btn-primary" href="#/inicio"><span className="txt">Ir al inicio</span></a>
          <button className="btn" onClick={signOut}><Icon name="logout" /><span className="txt">Cerrar sesión</span></button>
        </div>
      </>
    );
  }

  return (
    <>
      <header className="page-head">
        <h1>Entrar en Bellavista</h1>
        <p>Sin contraseñas: entra con tu cuenta de Google o con un enlace que te llega al correo. Si es la primera vez, se crea tu cuenta.</p>
      </header>

      <div className="card pad entrar" aria-busy={busy}>
        {googleEnabled && (
          <>
            <button className="btn btn-google" onClick={startGoogle} disabled={busy}>
              <svg viewBox="0 0 48 48" aria-hidden="true">
                <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.9 6.2C12.4 13.7 17.7 9.5 24 9.5z" />
                <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z" />
                <path fill="#FBBC05" d="M10.5 28.5c-.5-1.4-.8-2.9-.8-4.5s.3-3.1.8-4.5l-7.9-6.2C1 16.6 0 20.2 0 24s1 7.4 2.6 10.7l7.9-6.2z" />
                <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.2-13.5-10l-7.9 6.2C6.6 42.6 14.6 48 24 48z" />
              </svg>
              <span className="txt">Continuar con Google</span>
            </button>
            <p className="or" aria-hidden="true"><span>o con tu correo</span></p>
          </>
        )}

        {sent ? (
          <div className="sent" role="status">
            <Icon name="mail" />
            <p><b>Mira tu correo.</b> Te hemos enviado un enlace a {sent}. Ábrelo para entrar; caduca en 15 minutos y solo sirve una vez.</p>
            <button className="btn btn-ghost" onClick={() => { setSent(null); input.current?.focus(); }}><span className="txt">Usar otro correo</span></button>
          </div>
        ) : (
          <form onSubmit={sendLink}>
            <label className="field">
              <span>Tu correo</span>
              <input ref={input} className="input" type="email" inputMode="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} required />
            </label>
            <button className="btn btn-primary" disabled={busy || !email.trim()}><Icon name="mail" /><span className="txt">Enviarme el enlace</span></button>
          </form>
        )}

        {error && <p className="form-error" role="alert">{error}</p>}
      </div>

      <Commitments title="Al entrar, esto es lo que te prometemos" />
    </>
  );
}
