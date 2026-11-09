import { read, write, newId } from "@/api/db.js";
import { account } from "@/api/accounts.js";
import { KINDS, MAX_TEXT } from "@/data/kinds.js";

function view(post) {
  const db = read();
  const liked = db.myLikes.includes(post.id);
  const supported = db.mySupports.includes(post.id);
  return {
    ...post,
    author: account(post.authorId),
    mine: post.authorId === db.me.id,
    liked,
    likes: post.likes + (liked ? 1 : 0),
    supported,
    supports: post.supports + (supported ? 1 : 0),
    comments: db.comments
      .filter(c => c.postId === post.id)
      .sort((a, b) => a.createdAt - b.createdAt)
      .map(c => ({ ...c, author: account(c.authorId), mine: c.authorId === db.me.id })),
  };
}

function checkText(text) {
  const clean = (text || "").trim();
  if (!clean) throw new Error("Escribe un mensaje");
  if (clean.length > MAX_TEXT) throw new Error(`El mensaje no puede pasar de ${MAX_TEXT} letras`);
  return clean;
}

const toggle = (list, id) => (list.includes(id) ? list.filter(x => x !== id) : [...list, id]);

export async function listPosts() {
  return [...read().posts].sort((a, b) => b.createdAt - a.createdAt).map(view);
}

export async function getPost(id) {
  const post = read().posts.find(p => p.id === id);
  return post ? view(post) : null;
}

export async function createPost({ kind, title, text, placeId }) {
  if (!KINDS[kind]) throw new Error("Tipo de publicación desconocido");
  const post = {
    id: newId(),
    authorId: read().me.id,
    createdAt: Date.now(),
    kind,
    title: title?.trim() || undefined,
    text: checkText(text),
    placeId: placeId || undefined,
    status: kind === "incidencia" ? "recibido" : undefined,
    likes: 0,
    supports: 0,
  };
  write(db => {
    db.posts.push(post);
    if (kind === "propuesta") db.mySupports.push(post.id);
  });
  return view(post);
}

export async function deletePost(id) {
  write(db => {
    const post = db.posts.find(p => p.id === id);
    if (!post) return;
    if (post.authorId !== db.me.id) throw new Error("Solo puedes borrar tus publicaciones");
    db.posts = db.posts.filter(p => p.id !== id);
    db.comments = db.comments.filter(c => c.postId !== id);
  });
}

export async function toggleLike(id) {
  write(db => {
    db.myLikes = toggle(db.myLikes, id);
  });
}

export async function toggleSupport(id) {
  return write(db => {
    db.mySupports = toggle(db.mySupports, id);
    return db.mySupports.includes(id);
  });
}

export async function addComment(postId, text) {
  const comment = { id: newId(), postId, authorId: read().me.id, createdAt: Date.now(), text: checkText(text) };
  write(db => {
    if (!db.posts.some(p => p.id === postId)) throw new Error("Esta publicación ya no existe");
    db.comments.push(comment);
  });
}

export async function deleteComment(id) {
  write(db => {
    db.comments = db.comments.filter(c => c.id !== id || c.authorId !== db.me.id);
  });
}
