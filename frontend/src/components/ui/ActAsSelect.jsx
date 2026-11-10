import { getMe, myMemberships } from "@/api/index.js";
import { useData } from "@/lib/useData.js";

export function useActingAccounts() {
  const { data: me } = useData(getMe);
  const { data: memberships = [] } = useData(myMemberships);
  return { me, memberships, find: id => (id ? memberships.find(m => m.account.id === id)?.account : me) };
}

export default function ActAsSelect({ value, onChange, label }) {
  const { me, memberships } = useActingAccounts();
  if (memberships.length === 0) return null;
  return (
    <label className="field">
      <span>{label}</span>
      <select className="input" value={value} onChange={e => onChange(e.target.value)}>
        <option value="">{me?.name || "Tú"}</option>
        {memberships.map(m => <option key={m.account.id} value={m.account.id}>{m.account.name}</option>)}
      </select>
    </label>
  );
}
