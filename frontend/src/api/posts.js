import { api } from "@/lib/session.js";
import { notify } from "@/api/changes.js";
import { context } from "@/api/identity.js";
import { KIND_API, STATUS_API, toComment, toPost } from "@/api/mappers.js";
import { placeUuid } from "@/api/places.js";
import { MAX_COMMENT, MAX_TEXT } from "@/data/kinds.js";

function checkText(text, max) {
  const clean = (text || "").trim();
  if (!clean) throw new Error("Escribe un mensaje");
  if (clean.length > max) throw new Error(`El mensaje no puede pasar de ${max} letras`);
  return clean;
}

const asParam = as => (as ? `?as=${as}` : "");

async function page(query) {
  const [ctx, result] = await Promise.all([context(), api("GET", `/posts?size=50${query}`)]);
  return result.content.map(p => toPost(p, ctx));
}

export function listPosts() {
  return page("");
}

export function listPostsBy(accountId) {
  return page(`&author=${accountId}`);
}

export async function getPost(id) {
  try {
    const [ctx, post] = await Promise.all([context(), api("GET", `/posts/${id}`)]);
    return toPost(post, ctx);
  } catch (err) {
    if (err.status === 404) return null;
    throw err;
  }
}

export async function createPost({ kind, title, text, placeId, photoIds = [], as }) {
  const created = await api("POST", `/posts${asParam(as)}`, {
    type: KIND_API[kind],
    title: title?.trim() || null,
    body: checkText(text, MAX_TEXT),
    placeId: await placeUuid(placeId),
    attachmentIds: photoIds,
  });
  notify();
  return toPost(created, await context());
}

export async function updatePost(id, { title, text, placeId }) {
  await api("PUT", `/posts/${id}`, {
    title: title?.trim() || null,
    body: checkText(text, MAX_TEXT),
    placeId: await placeUuid(placeId),
  });
  notify();
}

export async function deletePost(id) {
  await api("DELETE", `/posts/${id}`);
  notify();
}

export async function setPostStatus(id, status) {
  await api("PUT", `/posts/${id}/status`, { status: STATUS_API[status] });
  notify();
}

export async function setPostResolved(id, resolved) {
  await api(resolved ? "PUT" : "DELETE", `/posts/${id}/resolved`);
  notify();
}

export async function toggleLike(post) {
  await api(post.liked ? "DELETE" : "PUT", `/posts/${post.id}/like`);
  notify();
  return !post.liked;
}

export async function toggleSupport(post) {
  await api(post.supported ? "DELETE" : "PUT", `/posts/${post.id}/support`);
  notify();
  return !post.supported;
}

export async function listComments(postId) {
  const [ctx, list] = await Promise.all([context(), api("GET", `/posts/${postId}/comments`)]);
  return list.map(c => toComment(c, ctx));
}

export async function addComment(postId, text, parentId) {
  await api("POST", `/posts/${postId}/comments`, { body: checkText(text, MAX_COMMENT), parentId: parentId || null });
  notify();
}

export async function updateComment(id, text) {
  await api("PUT", `/comments/${id}`, { body: checkText(text, MAX_COMMENT) });
  notify();
}

export async function deleteComment(id) {
  await api("DELETE", `/comments/${id}`);
  notify();
}
