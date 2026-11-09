import { read, write } from "@/api/db.js";
import { account } from "@/api/accounts.js";
import { isoDay } from "@/lib/dates.js";

export async function listEvents() {
  const db = read();
  const today = isoDay();
  return db.events
    .filter(e => e.date >= today)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
    .map(e => ({ ...e, organizer: account(e.organizerId), saved: db.savedEvents.includes(e.id) }));
}

export async function toggleSaveEvent(id) {
  return write(db => {
    const saved = db.savedEvents.includes(id);
    db.savedEvents = saved ? db.savedEvents.filter(x => x !== id) : [...db.savedEvents, id];
    return !saved;
  });
}
