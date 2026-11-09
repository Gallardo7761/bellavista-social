import { placeById } from "@/data/places.js";
import { Icon } from "@/components/ui/Icon.jsx";
import "./PlaceLink.css";

export default function PlaceLink({ id }) {
  const p = placeById[id];
  if (!p) return null;
  return (
    <a className="place-link" href={`#/mapa?lugar=${id}`}>
      <Icon name="pin" />
      <span className="txt">{p.name} · ver en el mapa</span>
    </a>
  );
}
