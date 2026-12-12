import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "ds_github_session";
export const STATE_COOKIE = "ds_github_oauth_state";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

function secret() {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 32) throw new Error("SESSION_SECRET is missing or too short.");
  return value;
}
function key() { return createHash("sha256").update(secret()).digest(); }
export function parseCookies(request) {
  return Object.fromEntries((request.headers.get("cookie") || "").split(";").map((part) => {
    const index = part.indexOf("=");
    return index < 0 ? ["", ""] : [part.slice(0, index).trim(), part.slice(index + 1).trim()];
  }).filter(([name]) => name));
}
export function cookie(name, value, options = {}) {
  const parts = [`${name}=${value}`, "Path=/", "Secure", "HttpOnly", "SameSite=Lax"];
  if (options.maxAge !== undefined) parts.push(`Max-Age=${options.maxAge}`);
  return parts.join("; ");
}
export function clearCookie(name) { return cookie(name, "", { maxAge: 0 }); }
export function signState(state) { return createHmac("sha256", secret()).update(state).digest("base64url"); }
export function verifyState(state, signature) {
  if (!state || !signature) return false;
  const expected = Buffer.from(signState(state));
  const received = Buffer.from(signature);
  return expected.length === received.length && timingSafeEqual(expected, received);
}
export function sealSession(payload) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(payload), "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString("base64url");
}
export function openSession(value) {
  if (!value || value.length > 6000) return null;
  try {
    const packed = Buffer.from(value, "base64url");
    if (packed.length < 29) return null;
    const decipher = createDecipheriv("aes-256-gcm", key(), packed.subarray(0, 12));
    decipher.setAuthTag(packed.subarray(12, 28));
    const payload = JSON.parse(Buffer.concat([decipher.update(packed.subarray(28)), decipher.final()]).toString("utf8"));
    if (!payload || typeof payload.accessToken !== "string" || !Number.isFinite(payload.expiresAt)) return null;
    return payload;
  } catch { return null; }
}
export function sessionCookie(payload) { return cookie(SESSION_COOKIE, sealSession(payload), { maxAge: SESSION_TTL_SECONDS }); }
export function json(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...headers },
  });
}
export function allowedOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return request.method === "GET";
  try {
    const { protocol, hostname } = new URL(origin);
    if (protocol === "https:" && ["darkstudio-code.netlify.app", "darkstudio-code.com", "dscode.dev"].includes(hostname)) return true;
    if (protocol === "https:" && hostname.endsWith("--darkstudio-code.netlify.app") && /^[a-z0-9-]+--darkstudio-code\.netlify\.app$/.test(hostname)) return true;
    return protocol === "http:" && ["localhost", "127.0.0.1"].includes(hostname);
  } catch { return false; }
}
export async function getSession(request) {
  const cookies = parseCookies(request);
  let session = openSession(cookies[SESSION_COOKIE]);
  if (!session) return { session: null };
  if (session.expiresAt <= Date.now() + 60_000) {
    if (typeof session.refreshToken !== "string" || !session.refreshToken || !process.env.GITHUB_CLIENT_ID || !process.env.GITHUB_CLIENT_SECRET) return { session: null, clear: true };
    const response = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST", headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({ client_id: process.env.GITHUB_CLIENT_ID, client_secret: process.env.GITHUB_CLIENT_SECRET, grant_type: "refresh_token", refresh_token: session.refreshToken }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || typeof data.access_token !== "string") return { session: null, clear: true };
    session = { accessToken: data.access_token, refreshToken: data.refresh_token || session.refreshToken, expiresAt: Date.now() + Math.max(60, Number(data.expires_in) || 28800) * 1000 };
    return { session, setCookie: sessionCookie(session) };
  }
  return { session };
}
export async function githubRequest(path, token, options = {}) {
  const response = await fetch(`https://api.github.com${path}`, {
    ...options,
    headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${token}`, "X-GitHub-Api-Version": "2022-11-28", ...(options.body ? { "Content-Type": "application/json" } : {}), ...options.headers },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(typeof data.message === "string" ? data.message : "GitHub API request failed.");
    error.status = response.status;
    throw error;
  }
  return data;
}
