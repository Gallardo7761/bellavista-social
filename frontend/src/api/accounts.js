import { api } from "@/lib/session.js";
import { notify } from "@/api/changes.js";
import { context, forgetIdentity, identity } from "@/api/identity.js";
import { ACCOUNT_TYPE_API, toAccount } from "@/api/mappers.js";
import { placeUuid } from "@/api/places.js";
import { MAX_NAME } from "@/data/kinds.js";

function cleanName(name) {
  const clean = (name || "").trim().replace(/\s+/g, " ");
  if (!clean) throw new Error("Escribe un nombre");
  if (clean.length > MAX_NAME) throw new Error(`El nombre no puede pasar de ${MAX_NAME} letras`);
  return clean;
}

export async function getMe() {
  return (await identity()).me;
}

export async function myMemberships() {
  return (await identity()).memberships;
}

async function saveAccount(account, changes) {
  const next = { ...account, ...changes };
  await api("PUT", `/accounts/${account.id}`, {
    name: cleanName(next.name),
    biography: next.desc?.trim() || null,
    avatarFileId: next.avatarFileId || null,
    placeId: await placeUuid(next.placeId),
  });
  forgetIdentity();
  notify();
}

export async function updateMe(changes) {
  const me = await getMe();
  if (!me) throw new Error("Tienes que entrar para hacer esto");
  await saveAccount(me, changes);
}

export async function getAccount(id) {
  const { places } = await context();
  return toAccount(await api("GET", `/accounts/${id}`), places);
}

export async function updateEntity(id, changes) {
  await saveAccount(await getAccount(id), changes);
}

export async function listDirectory() {
  const { places, identity: who } = await context();
  const [list, following] = await Promise.all([
    api("GET", "/accounts"),
    who.me ? api("GET", `/accounts/${who.me.id}/following`) : [],
  ]);
  const followed = new Set(following.map(a => a.id));
  return list.map(a => ({ ...toAccount(a, places), followed: followed.has(a.id) }));
}

export async function toggleFollow(account) {
  await api(account.followed ? "DELETE" : "PUT", `/accounts/${account.id}/follow`);
  notify();
  return !account.followed;
}

export async function createEntity({ type, name, desc, placeId }) {
  const created = await api("POST", "/accounts", {
    type: ACCOUNT_TYPE_API[type],
    name: cleanName(name),
    biography: desc?.trim() || null,
    placeId: await placeUuid(placeId),
  });
  forgetIdentity();
  notify();
  return created.id;
}

export async function listMembers(accountId) {
  return api("GET", `/accounts/${accountId}/members`);
}

export async function addMember(accountId, email, role) {
  await api("POST", `/accounts/${accountId}/members`, { email: email.trim(), role });
  notify();
}

export async function changeMemberRole(accountId, userId, role) {
  await api("PUT", `/accounts/${accountId}/members/${userId}`, { role });
  forgetIdentity();
  notify();
}

export async function removeMember(accountId, userId) {
  await api("DELETE", `/accounts/${accountId}/members/${userId}`);
  forgetIdentity();
  notify();
}

export async function deleteEntity(accountId) {
  await api("DELETE", `/accounts/${accountId}`);
  forgetIdentity();
  notify();
}
