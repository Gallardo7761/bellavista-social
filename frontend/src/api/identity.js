import { api, getSession } from "@/lib/session.js";
import { placeIndex } from "@/api/places.js";
import { toAccount } from "@/api/mappers.js";

const NOBODY = { me: null, memberships: [], ids: new Set() };

let cache = null;
let cachedToken = null;

async function load(session) {
  const [places, me, mine] = await Promise.all([
    placeIndex(),
    api("GET", `/accounts/${session.user.accountId}`),
    api("GET", "/accounts/mine"),
  ]);
  const memberships = mine.map(m => ({ account: toAccount(m.account, places), role: m.role }));
  return { me: toAccount(me, places), memberships, ids: new Set([me.id, ...memberships.map(m => m.account.id)]) };
}

export function identity() {
  const session = getSession();
  if (!session) return Promise.resolve(NOBODY);
  if (!cache || cachedToken !== session.token) {
    cachedToken = session.token;
    cache = load(session).catch(err => {
      cache = null;
      throw err;
    });
  }
  return cache;
}

export function forgetIdentity() {
  cache = null;
}

export async function context() {
  const [places, who] = await Promise.all([placeIndex(), identity()]);
  return { places, mine: who.ids, identity: who };
}
