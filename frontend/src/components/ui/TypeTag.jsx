import { ACCOUNT_TYPES } from "@/data/accounts.js";
import "./TypeTag.css";

export default function TypeTag({ acc }) {
  if (acc.type === "vecino") return null;
  const t = ACCOUNT_TYPES[acc.type];
  return <span className="type-tag" style={{ "--pc": t.color }}>{t.label}</span>;
}
