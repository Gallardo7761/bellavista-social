import { ACCOUNT_TYPES } from "@/data/accounts.js";
import { initials } from "@/lib/text.js";
import "./Avatar.css";

export default function Avatar({ acc, size = "" }) {
  const type = acc?.type || "vecino";
  return (
    <span className={`avatar ${size} ${type !== "vecino" ? "org" : ""}`} style={{ "--av": ACCOUNT_TYPES[type].color }} aria-hidden="true">
      {acc?.avatar ? <img src={acc.avatar} alt="" /> : <span>{initials(acc?.name || "?")}</span>}
    </span>
  );
}
