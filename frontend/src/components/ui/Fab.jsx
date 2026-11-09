import { Icon } from "@/components/ui/Icon.jsx";
import "./Fab.css";

export default function Fab({ onClick }) {
  return (
    <button className="fab" onClick={onClick}>
      <Icon name="plus" />
      <span className="txt">Publicar</span>
    </button>
  );
}
