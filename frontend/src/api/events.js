import { api } from "@/lib/session.js";
import { notify } from "@/api/changes.js";
import { context } from "@/api/identity.js";
import { REPEAT_API, toOccurrences } from "@/api/mappers.js";
import { placeUuid } from "@/api/places.js";

const byDate = (a, b) => (a.date + a.time).localeCompare(b.date + b.time);

export async function listEvents() {
  const [ctx, list] = await Promise.all([context(), api("GET", "/events")]);
  return list.flatMap(e => toOccurrences(e, ctx)).sort(byDate);
}

export async function toggleSaveEvent(event) {
  await api(event.saved ? "DELETE" : "PUT", `/events/${event.eventId}/interest`);
  notify();
  return !event.saved;
}

export async function createEvent({ title, desc, date, time, endTime, placeId, repeat, repeatUntil, as }) {
  if (!title?.trim()) throw new Error("Ponle un título a la actividad");
  if (!date || !time) throw new Error("Indica el día y la hora");
  const startsAt = new Date(`${date}T${time}`);
  const endsAt = endTime ? new Date(`${date}T${endTime}`) : null;
  if (endsAt && endsAt <= startsAt) throw new Error("La hora de fin tiene que ser después de la de inicio");
  await api("POST", `/events${as ? `?as=${as}` : ""}`, {
    title: title.trim(),
    description: desc?.trim() || null,
    placeId: await placeUuid(placeId),
    startsAt: startsAt.toISOString(),
    endsAt: endsAt?.toISOString() ?? null,
    repeat: REPEAT_API[repeat] ?? null,
    repeatUntil: repeat && repeatUntil ? repeatUntil : null,
  });
  notify();
}

export async function deleteEvent(eventId) {
  await api("DELETE", `/events/${eventId}`);
  notify();
}
