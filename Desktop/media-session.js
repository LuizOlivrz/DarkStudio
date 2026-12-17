const path = require("node:path");
const fsSync = require("node:fs");
const { app } = require("electron");
const { execFile } = require("node:child_process");
const { promisify } = require("node:util");
const fs = require("node:fs/promises");
const { fileURLToPath } = require("node:url");

const execFileAsync = promisify(execFile);
// O backend .NET precisa estar fora do ASAR para que o Windows possa executá-lo.
if (process.platform === "win32" && !process.env.WINDOWS_MEDIA_SESSIONS_BACKEND) {
  const backendRelativePath = path.join("node_modules", "windows-media-sessions", "bin", "win-x64", "windows-media-sessions-backend.exe");
  const backendPath = app.isPackaged
    ? path.join(process.resourcesPath, "app.asar.unpacked", backendRelativePath)
    : path.join(__dirname, "..", backendRelativePath);
  if (fsSync.existsSync(backendPath)) process.env.WINDOWS_MEDIA_SESSIONS_BACKEND = backendPath;
}

let stopPlatformMonitor = null;
let stopWindowsListener = null;
let windowsMediaApi = null;
let stopped = false;
let lastFingerprint = "";

function normalizeArtwork(value) {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (!/^data:/i.test(trimmed)) {
    // Some backends hand over raw base64 without the data URL prefix.
    if (trimmed.length > 512 && /^[A-Za-z0-9+/=\s]+$/.test(trimmed)) {
      return "data:image/jpeg;base64," + trimmed.replace(/\s+/g, "");
    }
    return "";
  }
  const base64Match = trimmed.match(/^data:([\s\S]*?);base64,([\s\S]*)$/i);
  let metadata;
  let payload;
  let isBase64 = false;
  if (base64Match) {
    metadata = base64Match[1];
    payload = base64Match[2];
    isBase64 = true;
  } else {
    const separator = trimmed.indexOf(",");
    if (separator === -1) return "";
    metadata = trimmed.slice(5, separator);
    payload = trimmed.slice(separator + 1);
  }
  if (!payload) return "";
  // Windows may report several MIME types joined by commas, for example
  // "image/jpeg,image/jpe,image/jpg;base64,...". Browsers reject that whole
  // string as an image type, so keep only the first valid image MIME type.
  const mimeTypes = metadata
    .split(/[;,]/)
    .map((type) => type.trim().toLowerCase())
    .filter(Boolean);
  const mime = mimeTypes.find((type) => /^image\/[a-z0-9.+-]+$/.test(type)) || "image/jpeg";
  return "data:" + mime + (isBase64 ? ";base64" : "") + "," + payload;
}

function normalizeSession(session) {
  if (!session || typeof session !== "object") return null;
  const title = String(session.title || "").trim();
  const artist = String(session.artist || "").trim();
  if (!title && !artist) return null;
  return {
    title: title || "Mídia em reprodução",
    artist: artist || "Artista desconhecido",
    album: String(session.albumTitle || session.album || "").trim(),
    artwork: normalizeArtwork(session.thumbnail),
    source: String(session.sourceAppDisplayName || session.source || "").trim()
  };
}

function publishIfChanged(snapshot, onUpdate) {
  const fingerprint = JSON.stringify(snapshot);
  if (fingerprint === lastFingerprint) return;
  lastFingerprint = fingerprint;
  onUpdate(snapshot);
}

async function readLinuxArtwork(value) {
  if (!value) return "";
  if (/^data:image\//i.test(value) || /^https?:\/\//i.test(value)) return value;
  try {
    const filePath = value.startsWith("file:") ? fileURLToPath(value) : value;
    const extension = filePath.toLowerCase().split(".").pop();
    const mime = ({ jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp" })[extension] || "image/jpeg";
    const bytes = await fs.readFile(filePath);
    return "data:" + mime + ";base64," + bytes.toString("base64");
  } catch {
    return "";
  }
}

async function readLinuxSession() {
  const format = "{{status}}\t{{title}}\t{{artist}}\t{{album}}\t{{mpris:artUrl}}\t{{playerName}}";
  try {
    const { stdout } = await execFileAsync("playerctl", ["-a", "metadata", "--format", format], {
      timeout: 2500,
      windowsHide: true,
      maxBuffer: 1024 * 1024
    });
    const sessions = stdout.split(/\r?\n/).map((line) => {
      const [status, title, artist, album, artwork, source] = line.split("\t");
      return { status, title, artist, album, artwork, source };
    }).filter((item) => item.status === "Playing" && (item.title || item.artist));
    const selected = sessions[0];
    if (!selected) return null;
    return {
      title: selected.title || "Mídia em reprodução",
      artist: selected.artist || "Artista desconhecido",
      album: selected.album || "",
      artwork: await readLinuxArtwork(selected.artwork),
      source: selected.source || ""
    };
  } catch {
    return null;
  }
}

async function readMacSession() {
  const script = [
    'tell application "System Events"',
    'set appNames to {"Spotify", "Music"}',
    'repeat with appName in appNames',
    'if (exists process (contents of appName)) then',
    'try',
    'if (contents of appName) is "Spotify" then',
    'tell application "Spotify"',
    'if player state is playing then return "PLAYING" & tab & name of current track & tab & artist of current track & tab & album of current track & tab & "Spotify"',
    'end tell',
    'else',
    'tell application "Music"',
    'if player state is playing then return "PLAYING" & tab & name of current track & tab & artist of current track & tab & album of current track & tab & "Music"',
    'end tell',
    'end if',
    'end try',
    'end if',
    'end repeat',
    'end tell',
    'return ""'
  ].join("\n");
  try {
    const { stdout } = await execFileAsync("osascript", ["-e", script], {
      timeout: 3500,
      windowsHide: true,
      maxBuffer: 256 * 1024
    });
    const [status, title, artist, album, source] = stdout.trim().split("\t");
    if (status !== "PLAYING" || (!title && !artist)) return null;
    return { title: title || "Mídia em reprodução", artist: artist || "Artista desconhecido", album: album || "", artwork: "", source: source || "" };
  } catch {
    return null;
  }
}

async function startMediaSessionMonitor(onUpdate) {
  if (typeof onUpdate !== "function") throw new TypeError("onUpdate precisa ser uma função.");
  stopped = false;
  lastFingerprint = "";

  if (process.platform === "win32") {
    try {
      windowsMediaApi = require("windows-media-sessions");
      const emitSessions = (sessions) => {
        if (stopped) return;
        const active = Array.from(sessions || [])
          .filter((session) => session.playbackStatus === "playing")
          .map(normalizeSession)
          .filter(Boolean);
        publishIfChanged(active[0] || null, onUpdate);
      };
      stopWindowsListener = windowsMediaApi.onSessionsChanged(emitSessions);
      try {
        emitSessions(await windowsMediaApi.getActiveSessions());
      } catch (error) {
        console.warn("DarkStudio: não foi possível obter a sessão de mídia inicial.", error);
      }
      return stopMediaSessionMonitor;
    } catch (error) {
      console.warn("DarkStudio: leitura de mídia do Windows indisponível.", error);
      publishIfChanged(null, onUpdate);
      return stopMediaSessionMonitor;
    }
  }

  const read = process.platform === "linux"
    ? readLinuxSession
    : process.platform === "darwin"
      ? readMacSession
      : null;

  if (!read) {
    publishIfChanged(null, onUpdate);
    return stopMediaSessionMonitor;
  }

  let running = false;
  const poll = async () => {
    if (stopped || running) return;
    running = true;
    try {
      publishIfChanged(await read(), onUpdate);
    } finally {
      running = false;
    }
  };
  await poll();
  const interval = setInterval(() => void poll(), process.platform === "linux" ? 2500 : 4000);
  stopPlatformMonitor = () => clearInterval(interval);
  return stopMediaSessionMonitor;
}

async function stopMediaSessionMonitor() {
  stopped = true;
  if (typeof stopWindowsListener === "function") {
    try { stopWindowsListener(); } catch {}
  }
  stopWindowsListener = null;
  if (typeof stopPlatformMonitor === "function") stopPlatformMonitor();
  stopPlatformMonitor = null;
  if (windowsMediaApi?.shutdown) {
    try { await windowsMediaApi.shutdown(); } catch {}
  }
  windowsMediaApi = null;
}

module.exports = { startMediaSessionMonitor, stopMediaSessionMonitor };
