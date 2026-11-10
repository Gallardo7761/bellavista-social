import { api } from "@/lib/session.js";
import { toPlace } from "@/api/mappers.js";

let cache = null;

export function listPlaces() {
  if (!cache) {
    cache = api("GET", "/places").then(list => list.map(toPlace), err => {
      cache = null;
      throw err;
    });
  }
  return cache;
}

export async function placeIndex() {
  const list = await listPlaces();
  return {
    list,
    bySlug: new Map(list.map(p => [p.id, p])),
    byUuid: new Map(list.map(p => [p.uuid, p])),
  };
}

export async function placeUuid(slug) {
  if (!slug) return null;
  return (await placeIndex()).bySlug.get(slug)?.uuid ?? null;
}

export function forgetPlaces() {
  cache = null;
}
