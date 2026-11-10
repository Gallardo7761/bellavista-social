import { isoDay } from "@/lib/dates.js";

const invert = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [v, k]));

export const ACCOUNT_TYPE = { PERSON: "vecino", PUBLIC: "publico", ASSOCIATION: "asociacion", BUSINESS: "comercio", BAR: "bar", CLUB: "club", BROTHERHOOD: "hermandad" };
export const ACCOUNT_TYPE_API = invert(ACCOUNT_TYPE);
export const KIND = { NORMAL: "vecinal", ISSUE: "incidencia", PROPOSAL: "propuesta", LOST: "perdido", SELF_PROMOTION: "oferta" };
export const KIND_API = invert(KIND);
export const STATUS = { OPEN: "pendiente", IN_PROGRESS: "en-curso", RESOLVED: "resuelto" };
export const STATUS_API = invert(STATUS);
export const LAYER = { PUBLIC: "publico", CULTURE: "cultura", BUSINESS: "comercio", PARK: "verde" };
export const REPEAT = { WEEKLY: "semanal", BIWEEKLY: "quincenal", MONTHLY: "mensual" };
export const REPEAT_API = invert(REPEAT);

export const EDIT_WINDOW = 15 * 60_000;

export const fileUrl = id => `/api/files/${id}`;

const time = ts => ts && Date.parse(ts);
const hhmm = d => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;

export function toPlace(p) {
  return {
    id: p.slug,
    uuid: p.id,
    layer: LAYER[p.type],
    name: p.name,
    lat: p.lat,
    lng: p.lon,
    address: p.address || undefined,
    desc: p.description || undefined,
  };
}

export function toAccount(a, places) {
  if (!a) return { id: "?", name: "Cuenta eliminada", type: "vecino" };
  return {
    id: a.id,
    name: a.name,
    type: ACCOUNT_TYPE[a.type] || "vecino",
    verified: a.verified,
    avatar: a.avatarFileId ? fileUrl(a.avatarFileId) : undefined,
    avatarFileId: a.avatarFileId || undefined,
    desc: a.biography || undefined,
    placeId: places?.byUuid.get(a.placeId)?.id,
  };
}

export function toPost(p, ctx, now = Date.now()) {
  const createdAt = time(p.createdAt);
  const mine = ctx.mine.has(p.author.id);
  return {
    id: p.id,
    author: toAccount(p.author, ctx.places),
    kind: KIND[p.type],
    title: p.title || undefined,
    text: p.body,
    placeId: ctx.places.byUuid.get(p.placeId)?.id,
    status: STATUS[p.status],
    statusHistory: (p.statusHistory || []).map(h => ({ status: STATUS[h.status], at: time(h.changedAt) })),
    resolvedAt: time(p.resolvedAt) || undefined,
    photos: (p.attachments || []).map(f => ({ id: f.id, url: fileUrl(f.id), name: f.name })),
    likes: p.stats.likes,
    liked: p.stats.liked,
    supports: p.stats.supports,
    supported: p.stats.supported,
    commentCount: p.stats.comments,
    edited: p.edited,
    hidden: p.hidden,
    createdAt,
    mine,
    canEdit: mine && now - createdAt < EDIT_WINDOW,
  };
}

export function toComment(c, ctx, now = Date.now()) {
  const createdAt = time(c.createdAt);
  const mine = Boolean(c.author && ctx.mine.has(c.author.id));
  return {
    id: c.id,
    postId: c.postId,
    parentId: c.parentId || undefined,
    author: c.author ? toAccount(c.author, ctx.places) : null,
    text: c.body,
    deleted: c.deleted,
    edited: c.edited,
    likes: c.likes,
    liked: c.liked,
    createdAt,
    mine,
    canEdit: mine && now - createdAt < EDIT_WINDOW,
  };
}

export function toOccurrences(e, ctx, { includePast = false } = {}) {
  const start = time(e.startsAt);
  const duration = e.endsAt ? time(e.endsAt) - start : null;
  const dates = e.occurrences?.length ? e.occurrences : includePast ? [e.startsAt] : [];
  const host = toAccount(e.host, ctx.places);
  return dates.map(iso => {
    const d = new Date(iso);
    return {
      id: `${e.id}@${iso}`,
      eventId: e.id,
      title: e.title,
      desc: e.description || undefined,
      date: isoDay(d),
      time: hhmm(d),
      endTime: duration ? hhmm(new Date(d.getTime() + duration)) : undefined,
      placeId: ctx.places.byUuid.get(e.placeId)?.id,
      organizer: host,
      saved: e.interested,
      interests: e.interests,
      repeat: REPEAT[e.repeat],
      repeatUntil: e.repeatUntil || undefined,
      mine: ctx.mine.has(host.id),
    };
  });
}
