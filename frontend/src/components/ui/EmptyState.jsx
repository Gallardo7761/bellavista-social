import { Icon } from "@/components/ui/Icon.jsx";
import "./EmptyState.css";

export default function EmptyState({ icon, title, text, action }) {
  return (
    <div className="card empty">
      <span className="empty-ico"><Icon name={icon} /></span>
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {action}
    </div>
  );
}
