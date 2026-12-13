import { SESSION_COOKIE, allowedOrigin, clearCookie, getSession, githubRequest, json } from "./github-session.mjs";

const MAX_FILE_BYTES = 1_000_000;
const MAX_COMMIT_BYTES = 3_000_000;
const MAX_COMMIT_FILES = 30;

function repoName(value) {
  const repo = String(value || "");
  if (!/^[A-Za-z0-9_.-]{1,100}\/[A-Za-z0-9_.-]{1,100}$/.test(repo)) throw new Error("Invalid repository.");
  return repo;
}
function apiRepo(repo) { return repo.split("/").map(encodeURIComponent).join("/"); }
function safePath(value) {
  const path = String(value || "").replace(/^\/+/, "");
  if (path.length > 500 || path.split("/").some((part) => !part || part === "." || part === "..")) throw new Error("Invalid file path.");
  return path;
}
function apiPath(path) { return path.split("/").map(encodeURIComponent).join("/"); }

export default async (request) => {
  if (!["GET", "POST"].includes(request.method)) return json({ error: "Method not allowed." }, 405, { Allow: "GET, POST" });
  if (!allowedOrigin(request)) return json({ error: "Origin not allowed." }, 403);
  const { session, setCookie, clear } = await getSession(request);
  const cookieHeaders = setCookie ? { "Set-Cookie": setCookie } : clear ? { "Set-Cookie": clearCookie(SESSION_COOKIE) } : {};

  if (request.method === "GET" && new URL(request.url).searchParams.get("action") === "status") {
    return json({ authenticated: Boolean(session) }, 200, cookieHeaders);
  }
  if (!session) return json({ error: "GitHub session expired. Connect your account again.", code: "AUTH_REQUIRED" }, 401, cookieHeaders);

  try {
    const url = new URL(request.url);
    if (request.method === "GET") {
      const action = url.searchParams.get("action");
      if (action === "repos") {
        const repos = await githubRequest("/user/repos?affiliation=owner%2Ccollaborator%2Corganization_member&sort=updated&per_page=100", session.accessToken);
        return json({ repos: repos.map((repo) => ({
          id: repo.id, full_name: repo.full_name, name: repo.name, private: repo.private,
          description: repo.description, default_branch: repo.default_branch,
          permissions: repo.permissions || {}, updated_at: repo.updated_at,
        })) }, 200, cookieHeaders);
      }
      const repo = repoName(url.searchParams.get("repo"));
      if (action === "branch-status") {
        const branch = String(url.searchParams.get("branch") || "");
        if (!/^[A-Za-z0-9._\/-]{1,250}$/.test(branch) || branch.split("/").some((part) => !part || part === "..")) return json({ error: "Invalid branch." }, 400, cookieHeaders);
        const refData = await githubRequest(`/repos/${apiRepo(repo)}/git/ref/heads/${apiPath(branch)}`, session.accessToken);
        return json({ branch, sha: refData.object?.sha || "" }, 200, cookieHeaders);
      }
      if (action === "branches") {
        const branches = await githubRequest(`/repos/${apiRepo(repo)}/branches?per_page=100`, session.accessToken);
        return json({ branches: branches.map((branch) => ({ name: branch.name, sha: branch.commit?.sha || "" })) }, 200, cookieHeaders);
      }
      if (action === "tree") {
        const branch = String(url.searchParams.get("branch") || "");
        if (!/^[A-Za-z0-9._/-]{1,250}$/.test(branch) || branch.split("/").some((part) => !part || part === "..")) return json({ error: "Invalid branch." }, 400, cookieHeaders);
        const data = await githubRequest(`/repos/${apiRepo(repo)}/git/trees/${apiPath(branch)}?recursive=1`, session.accessToken);
        return json({ truncated: Boolean(data.truncated), entries: (data.tree || []).map((entry) => ({
          path: entry.path, type: entry.type, size: entry.size, sha: entry.sha,
        })) }, 200, cookieHeaders);
      }
      if (action === "contents") {
        const path = url.searchParams.get("path") || "";
        const branch = url.searchParams.get("ref") || "";
        const query = branch ? `?ref=${encodeURIComponent(branch)}` : "";
        const endpoint = path ? `/repos/${apiRepo(repo)}/contents/${apiPath(safePath(path))}${query}` : `/repos/${apiRepo(repo)}/contents${query}`;
        const result = await githubRequest(endpoint, session.accessToken);
        if (Array.isArray(result)) return json({ kind: "directory", entries: result.map((entry) => ({
          name: entry.name, path: entry.path, type: entry.type, size: entry.size, sha: entry.sha,
        })) }, 200, cookieHeaders);
        if (result.type !== "file" || typeof result.content !== "string") return json({ error: "Unsupported GitHub content type." }, 415, cookieHeaders);
        const content = Buffer.from(result.content.replace(/\n/g, ""), "base64").toString("utf8");
        if (Buffer.byteLength(content, "utf8") > MAX_FILE_BYTES) return json({ error: "File exceeds the 1 MB editing limit." }, 413, cookieHeaders);
        return json({ kind: "file", file: { name: result.name, path: result.path, sha: result.sha, content } }, 200, cookieHeaders);
      }
      return json({ error: "Unknown action." }, 400, cookieHeaders);
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") return json({ error: "Invalid JSON body." }, 400, cookieHeaders);
    if (body.action === "logout") return json({ success: true }, 200, { "Set-Cookie": clearCookie(SESSION_COOKIE) });
    if (body.action !== "commit") return json({ error: "Unknown action." }, 400, cookieHeaders);

    const repo = repoName(body.repo);
    const branch = String(body.branch || "");
    const message = String(body.message || "").trim();
    const files = body.files;
    if (!/^[A-Za-z0-9._/-]{1,250}$/.test(branch) || branch.split("/").some((part) => !part || part === "..")) return json({ error: "Invalid branch." }, 400, cookieHeaders);
    if (!message || message.length > 200) return json({ error: "Commit message must contain 1 to 200 characters." }, 400, cookieHeaders);
    if (!Array.isArray(files) || !files.length || files.length > MAX_COMMIT_FILES) return json({ error: "Select between 1 and 30 changed files." }, 400, cookieHeaders);

    let total = 0;
    const unique = new Set();
    const normalized = files.map((file) => {
      const path = safePath(file?.path);
      if (unique.has(path) || typeof file?.content !== "string") throw new Error("Invalid or duplicated file.");
      unique.add(path);
      const size = Buffer.byteLength(file.content, "utf8");
      if (size > MAX_FILE_BYTES) throw new Error(`File exceeds 1 MB: ${path}`);
      total += size;
      return { path, content: file.content };
    });
    if (total > MAX_COMMIT_BYTES) return json({ error: "Commit exceeds the 3 MB limit." }, 413, cookieHeaders);

    const ref = await githubRequest(`/repos/${apiRepo(repo)}/git/ref/heads/${apiPath(branch)}`, session.accessToken);
    const parentSha = ref.object?.sha;
    if (!parentSha) return json({ error: "Could not resolve branch head." }, 409, cookieHeaders);
    const parent = await githubRequest(`/repos/${apiRepo(repo)}/git/commits/${parentSha}`, session.accessToken);
    const blobs = await Promise.all(normalized.map(async (file) => {
      const blob = await githubRequest(`/repos/${apiRepo(repo)}/git/blobs`, session.accessToken, {
        method: "POST", body: JSON.stringify({ content: file.content, encoding: "utf-8" }),
      });
      return { path: file.path, mode: "100644", type: "blob", sha: blob.sha };
    }));
    const tree = await githubRequest(`/repos/${apiRepo(repo)}/git/trees`, session.accessToken, {
      method: "POST", body: JSON.stringify({ base_tree: parent.tree.sha, tree: blobs }),
    });
    const commit = await githubRequest(`/repos/${apiRepo(repo)}/git/commits`, session.accessToken, {
      method: "POST", body: JSON.stringify({ message, tree: tree.sha, parents: [parentSha] }),
    });
    await githubRequest(`/repos/${apiRepo(repo)}/git/refs/heads/${apiPath(branch)}`, session.accessToken, {
      method: "PATCH", body: JSON.stringify({ sha: commit.sha, force: false }),
    });
    return json({ success: true, commit: { sha: commit.sha, url: commit.html_url, message } }, 200, cookieHeaders);
  } catch (error) {
    const status = Number(error?.status) || 400;
    if (status >= 500) console.error("GitHub API operation failed:", status);
    return json({ error: status === 409 || status === 422 ? "The branch changed or GitHub rejected the update. Refresh the branch and try again." : String(error?.message || "GitHub operation failed.").slice(0, 300) }, status === 401 ? 401 : status === 403 ? 403 : status === 404 ? 404 : status === 409 || status === 422 ? 409 : 400, cookieHeaders);
  }
};