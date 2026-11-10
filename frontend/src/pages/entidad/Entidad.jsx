import { useEffect, useState } from "react";
import { addMember, changeMemberRole, deleteEntity, getAccount, listMembers, myMemberships, removeMember, updateEntity, uploadPhoto } from "@/api/index.js";
import { Icon } from "@/components/ui/Icon.jsx";
import Avatar from "@/components/ui/Avatar.jsx";
import EmptyState from "@/components/ui/EmptyState.jsx";
import Loading from "@/components/ui/Loading.jsx";
import PlaceSelect from "@/components/ui/PlaceSelect.jsx";
import TypeTag from "@/components/ui/TypeTag.jsx";
import { ROLES } from "@/pages/entidades/Entidades.jsx";
import { go } from "@/lib/router.js";
import { toast, toastError } from "@/lib/toast.js";
import { useData } from "@/lib/useData.js";
import { useSession } from "@/lib/useSession.js";
import "@/pages/entidades/Entidades.css";

function Ficha({ account }) {
  const [form, setForm] = useState({ name: account.name, desc: account.desc || "", placeId: account.placeId || "" });
  const [busy, setBusy] = useState(false);

  useEffect(() => setForm({ name: account.name, desc: account.desc || "", placeId: account.placeId || "" }), [account]);

  function save(e) {
    e.preventDefault();
    setBusy(true);
    updateEntity(account.id, form).then(() => toast("Ficha guardada"), toastError).finally(() => setBusy(false));
  }

  async function changePhoto(e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      const photo = await uploadPhoto(file);
      await updateEntity(account.id, { avatarFileId: photo.id });
      toast("Foto cambiada");
    } catch (err) {
      toastError(err);
    }
  }

  return (
    <form className="card pad entity-form" onSubmit={save}>
      <div className="entity-photo">
        <Avatar acc={account} size="lg" />
        <label className="btn">
          <Icon name="camera" />
          <span className="txt">Cambiar foto</span>
          <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={changePhoto} />
        </label>
      </div>
      <label className="field">
        <span>Nombre</span>
        <input className="input" maxLength={40} required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
      </label>
      <label className="field">
        <span>Descripción</span>
        <textarea className="input" rows={3} maxLength={500} value={form.desc} onChange={e => setForm(f => ({ ...f, desc: e.target.value }))} />
      </label>
      <PlaceSelect value={form.placeId} onChange={placeId => setForm(f => ({ ...f, placeId }))} label="¿Dónde está?" />
      <button className="btn btn-primary" disabled={busy}><span className="txt">Guardar la ficha</span></button>
    </form>
  );
}

function Members({ accountId, owner, myUserId }) {
  const { data: members, loading } = useData(() => listMembers(accountId), [accountId]);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("EDITOR");

  function add(e) {
    e.preventDefault();
    addMember(accountId, email, role).then(() => {
      setEmail("");
      toast("Persona añadida");
    }, toastError);
  }

  function remove(m) {
    if (!confirm(`¿Quitar a ${m.name} de la entidad?`)) return;
    removeMember(accountId, m.userId).then(() => toast("Persona quitada"), toastError);
  }

  return (
    <>
      <h2 className="section-label">Quién la lleva</h2>
      <div className="card">
        {loading && <Loading />}
        <ul className="members">
          {members?.map(m => (
            <li key={m.userId}>
              <b>{m.name}{m.userId === myUserId && " (tú)"}</b>
              {owner ? (
                <select className="input" value={m.role} aria-label={`Papel de ${m.name}`}
                        onChange={e => changeMemberRole(accountId, m.userId, e.target.value).then(() => toast("Papel cambiado"), toastError)}>
                  {Object.entries(ROLES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              ) : (
                <span>{ROLES[m.role]}</span>
              )}
              {owner && m.userId !== myUserId && (
                <button className="btn btn-ghost" onClick={() => remove(m)}><span className="txt">Quitar</span></button>
              )}
            </li>
          ))}
        </ul>
      </div>
      {owner && (
        <form className="card pad member-form" onSubmit={add}>
          <label className="field">
            <span>Añadir a alguien por su correo</span>
            <input className="input" type="email" required value={email} onChange={e => setEmail(e.target.value)} />
            <small>Tiene que haber entrado antes en Bellavista.</small>
          </label>
          <label className="field">
            <span>Papel</span>
            <select className="input" value={role} onChange={e => setRole(e.target.value)}>
              <option value="EDITOR">Editor: publica y edita la ficha</option>
              <option value="OWNER">Responsable: además gestiona quién la lleva</option>
            </select>
          </label>
          <button className="btn btn-primary"><span className="txt">Añadir</span></button>
        </form>
      )}
    </>
  );
}

export default function Entidad({ arg }) {
  const session = useSession();
  const { data: memberships, loading } = useData(myMemberships);
  const { data: account } = useData(() => getAccount(arg), [arg]);
  const membership = memberships?.find(m => m.account.id === arg);

  if (!session) return <EmptyState icon="people" title="Entra para gestionar la entidad" action={<a className="btn btn-primary" href="#/entrar"><span className="txt">Entrar</span></a>} />;
  if (loading || !account) return <Loading />;
  if (!membership) return <EmptyState icon="people" title="No formas parte de esta entidad" text="Pide a quien la lleva que te añada con tu correo." />;

  const owner = membership.role === "OWNER";

  function leave() {
    if (!confirm(`¿Salir de ${account.name}? Dejarás de poder publicar en su nombre.`)) return;
    removeMember(arg, session.user.id).then(() => {
      toast("Has salido de la entidad");
      go("entidades");
    }, toastError);
  }

  function destroy() {
    if (!confirm(`¿Borrar ${account.name}? Se borrarán sus publicaciones y actividades. No se puede deshacer.`)) return;
    deleteEntity(arg).then(() => {
      toast("Entidad borrada");
      go("entidades");
    }, toastError);
  }

  return (
    <>
      <a className="back" href="#/entidades"><Icon name="back" />Tus entidades</a>
      <header className="page-head">
        <h1>{account.name}</h1>
        <p><TypeTag acc={account} /> {account.verified ? "Verificada" : "Sin verificar"} · Eres {ROLES[membership.role].toLowerCase()}</p>
      </header>
      <Ficha account={account} />
      <Members accountId={arg} owner={owner} myUserId={session.user.id} />
      <div className="entity-danger">
        <button className="btn btn-ghost" onClick={leave}><span className="txt">Salir de la entidad</span></button>
        {owner && <button className="btn btn-ghost" onClick={destroy}><Icon name="trash" /><span className="txt">Borrar la entidad</span></button>}
      </div>
    </>
  );
}
