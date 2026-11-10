import test from "node:test";
import assert from "node:assert/strict";

process.env.TZ = "Europe/Madrid";

const calls = [];
let routes = {};

globalThis.fetch = async (url, options = {}) => {
  const method = options.method || "GET";
  const path = url.replace(/^\/api/, "");
  calls.push({ method, path, body: typeof options.body === "string" ? JSON.parse(options.body) : options.body, auth: options.headers?.Authorization });
  const handler = routes[`${method} ${path.split("?")[0]}`];
  const [status, data] = handler ? handler(path) : [404, { detail: "No encontrado" }];
  return { status, ok: status < 400, json: async () => data };
};

const { verifyEmailLink, signOut } = await import("@/lib/session.js");
const api = await import("@/api/index.js");

const ana = { id: "acc-ana", type: "PERSON", name: "Ana", verified: false };
const avv = { id: "acc-avv", type: "ASSOCIATION", name: "AVV Bellavista", verified: true };

const post = {
  id: "p1", author: avv, type: "ISSUE", body: "Bache", placeId: "u-abastos", status: "OPEN", statusHistory: [],
  attachments: [], stats: { likes: 0, supports: 0, reposts: 0, comments: 0, liked: false, supported: false, reposted: false },
  edited: false, hidden: false, createdAt: new Date().toISOString(),
};

routes = {
  "POST /auth/email/verify": () => [200, { token: "t", expiresAt: "2099-01-01T00:00:00Z", newUser: false, user: { id: "user-ana", accountId: "acc-ana", email: "ana@example.com", role: "USER" } }],
  "GET /places": () => [200, [{ id: "u-abastos", slug: "abastos", type: "BUSINESS", name: "Mercado", lat: 37.32, lon: -5.96 }]],
  "GET /accounts/acc-ana": () => [200, ana],
  "GET /accounts/mine": () => [200, [{ account: avv, role: "OWNER" }]],
  "POST /posts": () => [201, post],
  "DELETE /posts/p1/like": () => [204, null],
  "GET /posts/gone": () => [404, { detail: "Publicación no encontrada" }],
  "GET /events": () => [200, [{
    id: "e1", host: avv, title: "Taller", startsAt: "2026-11-11T17:00:00Z", endsAt: null, repeat: "BIWEEKLY",
    occurrences: ["2026-11-25T17:00:00Z", "2026-11-11T17:00:00Z"], interested: false, interests: 0, placeId: "u-abastos",
  }]],
};

await verifyEmailLink("enlace");

test("entrar con un enlace no manda el token de una sesión anterior", async () => {
  await verifyEmailLink("otro-enlace");
  const sent = calls.findLast(c => c.path === "/auth/email/verify");
  assert.equal(sent.auth, undefined);
});

test("publicar como entidad envía el tipo, el lugar y la entidad", async () => {
  await api.createPost({ kind: "incidencia", text: "  Bache en la calle  ", placeId: "abastos", as: "acc-avv" });
  const sent = calls.findLast(c => c.method === "POST" && c.path.startsWith("/posts"));
  assert.equal(sent.path, "/posts?as=acc-avv");
  assert.equal(sent.auth, "Bearer t");
  assert.deepEqual(sent.body, { type: "ISSUE", title: null, body: "Bache en la calle", placeId: "u-abastos", attachmentIds: [] });
});

test("un mensaje vacío no llega al servidor", async () => {
  const before = calls.length;
  await assert.rejects(api.createPost({ kind: "vecinal", text: "   " }), /Escribe un mensaje/);
  assert.equal(calls.length, before);
});

test("me gusta se quita si ya estaba puesto", async () => {
  await api.toggleLike({ id: "p1", liked: true });
  assert.equal(calls.at(-1).method, "DELETE");
  assert.equal(calls.at(-1).path, "/posts/p1/like");
});

test("una publicación que ya no existe da null", async () => {
  assert.equal(await api.getPost("gone"), null);
});

test("la agenda pone cada fecha por separado y en orden", async () => {
  const events = await api.listEvents();
  assert.deepEqual(events.map(e => e.date), ["2026-11-11", "2026-11-25"]);
  assert.equal(events[0].repeat, "quincenal");
  assert.equal(events[0].placeId, "abastos");
  assert.equal(events[0].mine, true);
});

test("una actividad que acaba antes de empezar no se envía", async () => {
  const before = calls.length;
  await assert.rejects(api.createEvent({ title: "Mal", date: "2026-12-01", time: "18:00", endTime: "17:00" }), /hora de fin/);
  assert.equal(calls.length, before);
});

test("buscar con menos de dos letras no pregunta al servidor", async () => {
  const before = calls.length;
  assert.deepEqual((await api.search("a")).posts, []);
  assert.equal(calls.length, before);
});

test("sin sesión, escribir da un aviso claro", async () => {
  signOut();
  routes["POST /posts"] = () => [401, null];
  await assert.rejects(api.createPost({ kind: "vecinal", text: "Hola" }), /Tienes que entrar/);
  assert.equal(calls.at(-1).auth, undefined);
});
