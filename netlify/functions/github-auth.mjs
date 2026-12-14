import { randomBytes } from "node:crypto";
import { STATE_COOKIE, clearCookie, cookie, json, parseCookies, signState, verifyState, sessionCookie } from "./github-session.mjs";

function desktopReturnUrl(value, status) {
  if (value !== "app://darkstudio/index.html") return `/?github=${status}`;
  const target = new URL(value);
  target.searchParams.set("github", status);
  return target.toString();
}

function callbackUrl(request) {
  const url = new URL(request.url);
  const origin = `${url.protocol}//${url.host}`;
  const allowed = url.protocol === "http:"
    ? ["localhost", "127.0.0.1"].includes(url.hostname)
    : ["darkstudio-code.netlify.app", "darkstudio-code.com", "dscode.dev"].includes(url.hostname)
      || (/^[a-z0-9-]+--darkstudio-code\.netlify\.app$/.test(url.hostname) && url.hostname.endsWith("--darkstudio-code.netlify.app"));
  if (!allowed) throw new Error("Origin not allowed.");
  return `${origin}/.netlify/functions/github-auth`;
}

export default async (request) => {
  if (request.method !== "GET") return json({ error: "Method not allowed." }, 405, { Allow: "GET" });
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");

  if (!code) {
    if (url.searchParams.get("action") !== "login") return json({ error: "Use ?action=login to connect GitHub." }, 400);
    if (!process.env.GITHUB_CLIENT_ID || !process.env.GITHUB_CLIENT_SECRET || !process.env.SESSION_SECRET) {
      return json({ error: "GitHub authentication is not configured on the server." }, 503);
    }
    const nonce = randomBytes(32).toString("base64url");
    const returnTo = url.searchParams.get("return_to") === "app://darkstudio/index.html"
      ? "app://darkstudio/index.html"
      : "";
    const signedState = `${nonce}.${returnTo}`;
    const authorize = new URL("https://github.com/login/oauth/authorize");
    authorize.searchParams.set("client_id", process.env.GITHUB_CLIENT_ID);
    authorize.searchParams.set("redirect_uri", callbackUrl(request));
    authorize.searchParams.set("state", nonce);
    authorize.searchParams.set("allow_signup", "true");
    const headers = new Headers({ Location: authorize.toString(), "Cache-Control": "no-store" });
    headers.append("Set-Cookie", cookie(STATE_COOKIE, `${signedState}.${signState(signedState)}`, { maxAge: 600 }));
    return new Response(null, { status: 302, headers });
  }

  const cookies = parseCookies(request);
  const stored = cookies[STATE_COOKIE] || "";
  const signatureSeparator = stored.lastIndexOf(".");
  const signedState = signatureSeparator > 0 ? stored.slice(0, signatureSeparator) : "";
  const signature = signatureSeparator > 0 ? stored.slice(signatureSeparator + 1) : "";
  const stateSeparator = signedState.indexOf(".");
  const storedState = stateSeparator >= 0 ? signedState.slice(0, stateSeparator) : signedState;
  const returnTo = stateSeparator >= 0 ? signedState.slice(stateSeparator + 1) : "";
  const headers = new Headers({ "Cache-Control": "no-store" });
  headers.append("Set-Cookie", clearCookie(STATE_COOKIE));
  if (!state || state !== storedState || !verifyState(signedState, signature)) {
    headers.set("Location", desktopReturnUrl(returnTo, "auth-error"));
    return new Response(null, { status: 302, headers });
  }

  const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: process.env.GITHUB_CLIENT_ID,
      client_secret: process.env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: callbackUrl(request),
    }),
  });
  const tokenData = await tokenResponse.json().catch(() => ({}));
  if (!tokenResponse.ok || typeof tokenData.access_token !== "string") {
    console.error("GitHub OAuth token exchange failed:", tokenResponse.status);
    headers.set("Location", desktopReturnUrl(returnTo, "auth-error"));
    return new Response(null, { status: 302, headers });
  }

  const session = {
    accessToken: tokenData.access_token,
    refreshToken: typeof tokenData.refresh_token === "string" ? tokenData.refresh_token : "",
    expiresAt: Date.now() + Math.max(60, Number(tokenData.expires_in) || 28800) * 1000,
  };
  headers.append("Set-Cookie", sessionCookie(session));
  headers.set("Location", desktopReturnUrl(returnTo, "connected"));
  return new Response(null, { status: 302, headers });
};