import { read, write } from "@/api/db.js";
import { MAX_NAME } from "@/data/kinds.js";

const UNKNOWN = { id: "?", name: "Cuenta eliminada", type: "vecino" };

export function account(id) {
  const db = read();
  if (id === db.me.id) return { ...db.me, name: db.me.name || "Vecino" };
  return db.accounts.find(a => a.id === id) || UNKNOWN;
}

export async function getMe() {
  return { ...read().me };
}

export async function updateMe({ name }) {
  const clean = name.trim().replace(/\s+/g, " ");
  if (!clean) throw new Error("Escribe tu nombre");
  if (clean.length > MAX_NAME) throw new Error(`El nombre no puede pasar de ${MAX_NAME} letras`);
  write(db => {
    db.me.name = clean;
  });
}

export async function listDirectory() {
  const db = read();
  return db.accounts.filter(a => a.type !== "vecino").map(a => ({ ...a, followed: db.follows.includes(a.id) }));
}

export async function toggleFollow(id) {
  return write(db => {
    const following = db.follows.includes(id);
    db.follows = following ? db.follows.filter(x => x !== id) : [...db.follows, id];
    return !following;
  });
}
