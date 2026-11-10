import { api } from "@/lib/session.js";
import { context } from "@/api/identity.js";
import { toAccount, toOccurrences, toPlace, toPost } from "@/api/mappers.js";

const EMPTY = { posts: [], events: [], entities: [], places: [] };

export async function search(query) {
  const q = (query || "").trim();
  if (q.length < 2) return EMPTY;
  const [ctx, found] = await Promise.all([context(), api("GET", `/search?q=${encodeURIComponent(q)}`)]);
  return {
    posts: found.posts.map(p => toPost(p, ctx)),
    events: found.events.flatMap(e => toOccurrences(e, ctx, { includePast: true }).slice(0, 1)),
    entities: found.accounts.map(a => toAccount(a, ctx.places)),
    places: found.places.map(toPlace),
  };
}
