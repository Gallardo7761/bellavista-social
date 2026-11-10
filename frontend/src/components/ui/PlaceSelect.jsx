import { placeIndex } from "@/api/index.js";
import { useData } from "@/lib/useData.js";

export default function PlaceSelect({ value, onChange, label = "¿Dónde?", optional = true }) {
  const { data: places } = useData(placeIndex);
  return (
    <label className="field">
      <span>{label} {optional && <small>(si quieres)</small>}</span>
      <select className="input" value={value} onChange={e => onChange(e.target.value)}>
        <option value="">Sin lugar concreto</option>
        {places?.list.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
      </select>
    </label>
  );
}
