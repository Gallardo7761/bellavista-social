import test from "node:test";
import assert from "node:assert/strict";
import { KIND_API, STATUS_API, toAccount, toOccurrences, toPlace, toPost } from "@/api/mappers.js";

process.env.TZ = "Europe/Madrid";

const places = {
  byUuid: new Map([["u-abastos", { id: "abastos" }]]),
  bySlug: new Map([["abastos", { id: "abastos", uuid: "u-abastos" }]]),
};
const ctx = { places, mine: new Set(["acc-ana"]) };

const apiPost = (overrides = {}) => ({
  id: "p1",
  author: { id: "acc-ana", type: "PERSON", name: "Ana", verified: false },
  type: "ISSUE",
  title: null,
  body: "Farola fundida",
  placeId: "u-abastos",
  status: "IN_PROGRESS",
  statusHistory: [{ status: "OPEN", changedAt: "2026-11-10T10:00:00Z" }, { status: "IN_PROGRESS", changedAt: "2026-11-10T11:00:00Z" }],
  attachments: [{ id: "f1", name: "foto.jpg" }],
  stats: { likes: 2, supports: 0, reposts: 0, comments: 3, liked: true, supported: false, reposted: false },
  edited: false,
  hidden: false,
  createdAt: "2026-11-10T10:00:00Z",
  ...overrides,
});

test("una publicación del backend se traduce a lo que pinta la web", () => {
  const post = toPost(apiPost(), ctx, Date.parse("2026-11-10T10:05:00Z"));
  assert.equal(post.kind, "incidencia");
  assert.equal(post.status, "en-curso");
  assert.equal(post.placeId, "abastos");
  assert.equal(post.commentCount, 3);
  assert.deepEqual(post.statusHistory.map(h => h.status), ["pendiente", "en-curso"]);
  assert.equal(post.photos[0].url, "/api/files/f1");
  assert.equal(post.mine, true);
  assert.equal(post.canEdit, true);
});

test("pasados 15 minutos ya no se puede editar", () => {
  const post = toPost(apiPost(), ctx, Date.parse("2026-11-10T10:16:00Z"));
  assert.equal(post.canEdit, false);
});

test("lo de otros no es mío ni se puede editar", () => {
  const post = toPost(apiPost({ author: { id: "acc-luis", type: "BAR", name: "Bar Luis" } }), ctx);
  assert.equal(post.mine, false);
  assert.equal(post.canEdit, false);
  assert.equal(post.author.type, "bar");
});

test("una actividad recurrente da una fila por fecha, con su hora de fin", () => {
  const rows = toOccurrences({
    id: "e1",
    host: { id: "acc-ana", type: "PERSON", name: "Ana" },
    title: "Taller",
    startsAt: "2026-11-11T17:00:00Z",
    endsAt: "2026-11-11T19:00:00Z",
    repeat: "WEEKLY",
    occurrences: ["2026-11-11T17:00:00Z", "2026-11-18T17:00:00Z"],
    interested: true,
    interests: 4,
    placeId: null,
  }, ctx);
  assert.equal(rows.length, 2);
  assert.deepEqual(rows.map(r => [r.date, r.time, r.endTime]), [["2026-11-11", "18:00", "20:00"], ["2026-11-18", "18:00", "20:00"]]);
  assert.equal(rows[0].repeat, "semanal");
  assert.equal(rows[0].eventId, "e1");
  assert.equal(rows[0].mine, true);
});

test("una cuenta borrada se muestra con un nombre genérico", () => {
  assert.equal(toAccount(null).name, "Cuenta eliminada");
});

test("los lugares usan su slug como identificador en la web", () => {
  const place = toPlace({ id: "u1", slug: "civico", type: "PUBLIC", name: "Centro Cívico", lat: 37.3, lon: -5.9 });
  assert.deepEqual([place.id, place.uuid, place.layer, place.lng], ["civico", "u1", "publico", -5.9]);
});

test("los nombres de la web vuelven a los del backend", () => {
  assert.equal(KIND_API.oferta, "SELF_PROMOTION");
  assert.equal(STATUS_API.resuelto, "RESOLVED");
});
