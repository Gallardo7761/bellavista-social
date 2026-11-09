import { toDate, MONTHS } from "@/lib/dates.js";
import "./DateChip.css";

export default function DateChip({ iso }) {
  const d = toDate(iso);
  return (
    <div className="date-chip" aria-hidden="true">
      <span>{MONTHS[d.getMonth()]}</span>
      <b>{d.getDate()}</b>
    </div>
  );
}
