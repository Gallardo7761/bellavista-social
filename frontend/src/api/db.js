const KEY = "bv-db";
const VERSION = 1;
const listeners = new Set();

const empty = () => ({
  version: VERSION,
  me: { id: "yo", name: "", type: "vecino" },
  accounts: [],
  posts: [],
  comments: [],
  events: [],
  myLikes: [],
  mySupports: [],
  savedEvents: [],
  follows: [],
});

function storage() {
  try {
    return typeof localStorage?.getItem === "function" ? localStorage : null;
  } catch {
    return null;
  }
}

function load() {
  try {
    const saved = JSON.parse(storage()?.getItem(KEY));
    return saved?.version === VERSION ? saved : empty();
  } catch {
    return empty();
  }
}

let db = load();

export const read = () => db;

export function write(mutate) {
  const result = mutate(db);
  try {
    storage()?.setItem(KEY, JSON.stringify(db));
  } catch {
    return result;
  } finally {
    listeners.forEach(l => l());
  }
  return result;
}

export function onChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

if (typeof window !== "undefined") {
  window.addEventListener("storage", e => {
    if (e.key !== KEY) return;
    db = load();
    listeners.forEach(l => l());
  });
}
