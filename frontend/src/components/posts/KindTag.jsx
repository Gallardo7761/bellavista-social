import { Icon } from "@/components/ui/Icon.jsx";
import { KINDS } from "@/data/kinds.js";
import "./KindTag.css";

export default function KindTag({ kind }) {
  const k = KINDS[kind];
  if (!k.tag) return null;
  return (
    <span className="kind-tag" style={{ "--kc": k.color }}>
      <Icon name={k.icon} />
      <span className="txt">{k.tag}</span>
    </span>
  );
}
