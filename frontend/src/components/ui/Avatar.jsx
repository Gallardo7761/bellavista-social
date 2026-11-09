import { ACCOUNT_TYPES } from "@/data/accounts.js";
import { initials } from "@/lib/text.js";
import "./Avatar.css";

export default function Avatar({ acc, size = "" }) {
  const t = ACCOUNT_TYPES[acc.type];
  return (
    <span className={`avatar ${size} ${acc.type !== "vecino" ? "org" : ""}`} style={{ "--av": t.color }} aria-hidden="true">
      <span>{initials(acc.name)}</span>
    </span>
  );
}
