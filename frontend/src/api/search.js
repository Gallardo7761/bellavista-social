import { listPosts } from "@/api/posts.js";
import { listEvents } from "@/api/events.js";
import { listDirectory } from "@/api/accounts.js";
import { PLACES } from "@/data/places.js";
import { normalize } from "@/lib/text.js";

export async function search(query) {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return { posts: [], events: [], entities: [], places: [] };
  const match = (...fields) => {
    const text = normalize(fields.filter(Boolean).join(" "));
    return words.every(w => text.includes(w));
  };
  const [posts, events, entities] = await Promise.all([listPosts(), listEvents(), listDirectory()]);
  return {
    posts: posts.filter(p => match(p.title, p.text, p.author.name)),
    events: events.filter(e => match(e.title, e.organizer.name)),
    entities: entities.filter(a => match(a.name, a.desc)),
    places: PLACES.filter(p => match(p.name, p.address, p.desc)),
  };
}
