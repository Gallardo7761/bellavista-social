import { useState } from "react";
import { createEntity, myMemberships } from "@/api/index.js";
import Avatar from "@/components/ui/Avatar.jsx";
import EmptyState from "@/components/ui/EmptyState.jsx";
import Loading from "@/components/ui/Loading.jsx";
import PlaceSelect from "@/components/ui/PlaceSelect.jsx";
import TypeTag from "@/components/ui/TypeTag.jsx";
import Verified from "@/components/ui/Verified.jsx";
import { ACCOUNT_TYPES } from "@/data/accounts.js";
import { go } from "@/lib/router.js";
import { toast } from "@/lib/toast.js";
import { useData } from "@/lib/useData.js";
import { useSession } from "@/lib/useSession.js";
import "./Entidades.css";

export const ROLES = { OWNER: "Responsable", EDITOR: "Editor" };
const TYPES = Object.entries(ACCOUNT_TYPES).filter(([key]) => key !== "vecino");

export default function Entidades() {
  const session = useSession();
  const { data: memberships, loading } = useData(myMemberships);
  const [form, setForm] = useState({ type: "asociacion", name: "", desc: "", placeId: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!session) {
    return (
      <EmptyState
        icon="people"
        title="Entra para gestionar entidades"
        text="Asociaciones, hermandades, clubes, bares y comercios del barrio."
        action={<a className="btn btn-primary" href="#/entrar"><span className="txt">Entrar</span></a>}
      />
    );
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const id = await createEntity(form);
      toast("Entidad creada");
      go(`entidad/${id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <header className="page-head">
        <h1>Tus entidades</h1>
        <p>Las asociaciones, hermandades, clubes, bares y comercios que llevas. Puedes publicar y crear actividades en su nombre.</p>
      </header>

      {loading && <Loading />}
      {memberships?.length > 0 && (
        <ul className="entity-list">
          {memberships.map(({ account, role }) => (
            <li key={account.id}>
              <a className="card entity-item" href={`#/entidad/${account.id}`}>
                <Avatar acc={account} />
                <div>
                  <b>{account.name} {account.verified && <Verified />}</b>
                  <span className="entity-meta"><TypeTag acc={account} /> {ROLES[role]}</span>
                </div>
                <span className="link">Gestionar</span>
              </a>
            </li>
          ))}
        </ul>
      )}

      <h2 className="section-label">Dar de alta una entidad</h2>
      <form className="card pad entity-form" onSubmit={submit}>
        <label className="field">
          <span>Qué es</span>
          <select className="input" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
            {TYPES.map(([key, t]) => <option key={key} value={key}>{t.label}</option>)}
          </select>
        </label>
        <label className="field">
          <span>Nombre</span>
          <input className="input" maxLength={40} required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
        </label>
        <label className="field">
          <span>Descripción <small>(si quieres)</small></span>
          <textarea className="input" rows={3} maxLength={500} value={form.desc} onChange={e => setForm(f => ({ ...f, desc: e.target.value }))} />
        </label>
        <PlaceSelect value={form.placeId} onChange={placeId => setForm(f => ({ ...f, placeId }))} label="¿Dónde está?" />
        <p className="choice-hint">Aparecerá como «sin verificar» hasta que un moderador compruebe que la representas.</p>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="btn btn-primary" disabled={busy}><span className="txt">Crear entidad</span></button>
      </form>
    </>
  );
}
