import { api } from "@/lib/session.js";
import { REPORT_REASONS } from "@/data/reports.js";

export async function reportContent({ type, id, reason, details }) {
  if (!REPORT_REASONS.some(r => r.value === reason)) throw new Error("Elige un motivo");
  const clean = (details || "").trim();
  if (clean.length > 500) throw new Error("La explicación no puede pasar de 500 letras");
  await api("POST", "/reports", { targetType: type, targetId: id, reason, details: clean || null });
}
