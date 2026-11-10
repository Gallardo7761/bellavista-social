import { placeIndex } from "@/api/index.js";
import { Icon } from "@/components/ui/Icon.jsx";
import { useData } from "@/lib/useData.js";
import "./PlaceLink.css";

export default function PlaceLink({ id }) {
  const { data: places } = useData(placeIndex);
  const p = id && places?.bySlug.get(id);
  if (!p) return null;
  return (
    <a className="place-link" href={`#/mapa?lugar=${id}`}>
      <Icon name="pin" />
      <span className="txt">{p.name} · ver en el mapa</span>
    </a>
  );
}
