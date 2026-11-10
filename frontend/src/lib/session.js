import { notify } from "@/api/changes.js";

const KEY = "bv-session";
const GOOGLE_KEY = "bv-google";
const GOOGLE_CLIENT_ID = import.meta.env?.VITE_GOOGLE_CLIENT_ID;
const listeners = new Set();

export const googleEnabled = Boolean(GOOGLE_CLIENT_ID);

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return saved && new Date(saved.expiresAt) > new Date() ? saved : null;
  } catch {
    return null;
  }
}

let session = load();

function save(next) {
  session = next;
  try {
    if (next) localStorage.setItem(KEY, JSON.stringify(next));
    else localStorage.removeItem(KEY);
  } catch {
    return;
  } finally {
    listeners.forEach(l => l());
    notify();
  }
}

export const getSession = () => session;

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function failure(message, status) {
  const error = new Error(message);
  error.status = status;
  return error;
}

export async function api(method, path, body, { auth = true } = {}) {
  const form = typeof FormData !== "undefined" && body instanceof FormData;
  const token = auth && session ? session.token : null;
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: {
        ...(body && !form && { "Content-Type": "application/json" }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body && (form ? body : JSON.stringify(body)),
    });
  } catch {
    throw failure("No hay conexión con el servidor. Inténtalo dentro de un rato", 0);
  }
  if (res.status === 202 || res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (res.status === 401) {
    if (!token) throw failure(data?.detail || "Tienes que entrar para hacer esto", 401);
    save(null);
    if (method === "GET") return api(method, path, body, { auth: false });
    throw failure("Tu sesión ha caducado. Vuelve a entrar", 401);
  }
  if (res.status === 400) {
    const detail = data?.detail;
    throw failure(detail && detail !== "Invalid request content." ? detail : "Revisa lo que has escrito", 400);
  }
  if (!res.ok) throw failure(data?.detail || "Algo ha fallado. Inténtalo dentro de un rato", res.status);
  return data;
}

export async function requestEmailLink(email) {
  await api("POST", "/auth/email", { email: email.trim() }, { auth: false });
}

export async function verifyEmailLink(token) {
  const result = await api("POST", "/auth/email/verify", { token }, { auth: false });
  save(result);
  return result;
}

export async function signInWithGoogle(idToken) {
  const result = await api("POST", "/auth/google", { idToken }, { auth: false });
  save(result);
  return result;
}

export function signOut() {
  save(null);
}

export async function deleteAccount() {
  await api("DELETE", "/auth/me");
  save(null);
}

function random() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
}

export function startGoogle() {
  const state = random();
  const nonce = random();
  sessionStorage.setItem(GOOGLE_KEY, JSON.stringify({ state, nonce }));
  const params = new URLSearchParams({
    client_id: GOOGLE_CLIENT_ID,
    redirect_uri: location.origin + location.pathname,
    response_type: "id_token",
    scope: "openid email profile",
    prompt: "select_account",
    state,
    nonce,
  });
  location.assign(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
}

function nonceOf(idToken) {
  try {
    const payload = idToken.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(payload)).nonce;
  } catch {
    return null;
  }
}

function takeGoogleReturn() {
  const hash = location.hash.slice(1);
  if (!/(^|&)(id_token|error)=/.test(hash)) return null;
  const params = new URLSearchParams(hash);
  history.replaceState(null, "", `${location.pathname}${location.search}#/entrar`);
  let expected = null;
  try {
    expected = JSON.parse(sessionStorage.getItem(GOOGLE_KEY));
    sessionStorage.removeItem(GOOGLE_KEY);
  } catch {
    expected = null;
  }
  if (params.get("error")) {
    return { error: params.get("error") === "access_denied" ? "Has cancelado la entrada con Google" : "Google no ha podido completar la entrada" };
  }
  const idToken = params.get("id_token");
  if (!expected || params.get("state") !== expected.state || nonceOf(idToken) !== expected.nonce) {
    return { error: "No se ha podido comprobar la entrada con Google. Vuelve a intentarlo" };
  }
  return { idToken };
}

let googleReturn = typeof window === "undefined" ? null : takeGoogleReturn();

export function consumeGoogleReturn() {
  const pending = googleReturn;
  googleReturn = null;
  return pending;
}
