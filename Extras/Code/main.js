// 🌑 DarkStudio — Main Script / Script Principal
// ─────────────────────────────────────────────

let chatOpen = false;
export function chatOpenValue(value) {
  chatOpen = value;
}

// ─────────────────────────────────────────────
// 🧠 Chat Verification / Verificação do Chat
// ─────────────────────────────────────────────

export function ChatVerification() {
  return chatOpen;
}

// ─────────────────────────────────────────────
// 🚫 Block Access for Mobile Devices
// 🚫 Bloqueia acesso em dispositivos móveis
// ─────────────────────────────────────────────

window.addEventListener("beforeunload", () => {
  console.log("A página está prestes a ser descarregada!");
});

import {
  blockWeb,
  setDevMode,
  getDevMode,
  t,
  getDevice,
  EXECUTOR_CONFIG,
  loadLanguage,
  devLog,
  getCurrentLanguage,
} from "./config.js";
import { beginSettingsSession, hasPendingSettingsChanges, saveSettingsSession, discardSettingsSession, getShortcut, setShortcut, resetShortcuts, updateCodeLanguage, getSettingsSnapshot, replaceSettingsFromJson, replaceKeysFromJson } from "./settings-store.js";
import { detectLanguage } from "./language-detection.js";
import { setupPanelResizers } from "./panel-resizers.js";

if (!blockWeb) {
  // ─────────────────────────────────────────────
  // 🧠 Element References / Referências de Elementos
  // ─────────────────────────────────────────────

  const languageDisplay = document.querySelector("#code-language h4");
  const isMobile = getDevice();
  const borderColorInput = document.getElementById("border-color-input");
  const resetBorderColorButton = document.getElementById("reset-border-color");
  const accentColorInput = document.getElementById("accent-color-input");
  const resetAccentColorButton = document.getElementById("reset-accent-color");
  const editor = document.getElementById("main-content");
  const executorPanel = document.getElementById("executor-panel");
  const executorOutput = document.getElementById("executor-output");
  const configMenu = document.getElementById("config");
  const SETTINGS_SCROLL_KEY = "darkstudio-settings-scroll-top";
  const ACTIVE_WORKBENCH_VIEW_KEY = "darkstudio-active-workbench-view";
  let settingsScrollSaveTimer = 0;
  const chat = document.getElementById("chat");
  const signatureInput = document.getElementById("signature-input");
  const signatureFontInput = document.getElementById("signature-font-url");
  const signatureFontStatus = document.getElementById("signature-font-status");
  const resetSignatureButton = document.getElementById("reset-signature");
  const signatureElement = document.getElementById("signature");
  const debuggerLauncher = document.getElementById("debugger-launcher");
  const WebsiteContainer = document.getElementById("Website-Container");
  const inlineChat = document.getElementById("inline-chat");
  const chatMountQuery = window.matchMedia("(max-width: 700px)");

  // Desktop: chat como painel irmão. Mobile: chat dentro do main-content.
  function syncNightCoderMount() {
    if (!chat) return;
    const mount = chatMountQuery.matches ? editor : WebsiteContainer;
    if (mount && chat.parentElement !== mount) mount.appendChild(chat);
    chat.classList.toggle("mobile-mounted", chatMountQuery.matches);
  }

  syncNightCoderMount();
  chatMountQuery.addEventListener?.("change", syncNightCoderMount);

  function syncNightCoderLauncher(isOpen) {
    const launcher = document.getElementById("nightcoder-launcher");
    launcher?.classList.toggle("is-active", isOpen);
    launcher?.setAttribute("aria-pressed", String(isOpen));
  }

  function closeChatPanel() {
    const wasOpen =
      chatOpen || WebsiteContainer?.classList.contains("with-chat");
    document.getElementById("input")?.blur();
    inlineChat?.classList.remove("is-open");
    if (inlineChat) {
      inlineChat.style.display = "none";
      inlineChat.style.pointerEvents = "none";
      inlineChat.setAttribute("aria-hidden", "true");
    }
    chat?.classList.remove("inline-mode", "is-open");
    if (chat) {
      chat.style.display = "none";
      chat.style.pointerEvents = "none";
      chat.setAttribute("aria-hidden", "true");
    }
    WebsiteContainer?.classList.remove("with-chat", "chat-resize-hidden");
    WebsiteContainer?.classList.add("no-chat");
    if (!document.getElementById("options")?.hidden) {
      window.darkStudioPanelLayout?.setPriority?.("options");
    }
    chatOpen = false;
    syncNightCoderLauncher(false);
    return wasOpen;
  }

  async function openIntegratedChat() {
    await window.darkStudioLoadNightCoder?.();
    window.dispatchEvent(new Event("darkstudio:chat-opening"));
    inlineChat?.classList.remove("is-open");
    if (inlineChat) {
      inlineChat.style.display = "none";
      inlineChat.style.pointerEvents = "none";
      inlineChat.setAttribute("aria-hidden", "true");
    }
    chat?.classList.remove("inline-mode");
    if (chat) {
      chat.classList.add("is-open");
      chat.style.display = "flex";
      chat.style.pointerEvents = "auto";
      chat.setAttribute("aria-hidden", "false");
    }
    WebsiteContainer?.classList.remove("no-chat", "chat-resize-hidden");
    WebsiteContainer?.classList.add("with-chat");
    window.darkStudioPanelLayout?.setPriority?.("chat");
    chatOpen = true;
    syncNightCoderLauncher(true);
    document.getElementById("input")?.focus();
  }

  window.darkStudioOpenInlineChat = async () => {
    if (!chat || !inlineChat) return false;
    await window.darkStudioLoadNightCoder?.();
    window.dispatchEvent(new Event("darkstudio:chat-opening"));
    document.getElementById("input")?.blur();
    chat.classList.add("inline-mode", "is-open");
    chat.style.display = "flex";
    chat.style.pointerEvents = "auto";
    chat.setAttribute("aria-hidden", "false");
    inlineChat.style.display = "flex";
    inlineChat.style.pointerEvents = "auto";
    inlineChat.setAttribute("aria-hidden", "false");
    inlineChat.classList.add("is-open");
    WebsiteContainer?.classList.remove("no-chat", "chat-resize-hidden");
    WebsiteContainer?.classList.add("with-chat");
    window.darkStudioPanelLayout?.setPriority?.("chat");
    chatOpen = true;
    syncNightCoderLauncher(false);
    return true;
  };

  window.darkStudioCloseInlineChat = () => {
    if (!chat?.classList.contains("inline-mode")) return false;
    return closeChatPanel();
  };

  window.darkStudioOpenNightCoder = openIntegratedChat;
  window.darkStudioCloseNightCoder = closeChatPanel;

  // O terminal desktop e os dois modos do NightCoder compartilham a mesma
  // coluna lateral: abrir o terminal encerra qualquer modo de chat ativo.
  window.addEventListener("darkstudio:terminal-opening", closeChatPanel);
  closeChatPanel();

  // A execução ocupa o próprio espaço de #main-content; #options permanece independente.
  if (editor && executorPanel && executorPanel.parentElement !== editor) {
    editor.appendChild(executorPanel);
  }
  let configValue = false;
  let currentDetectedLanguage = "";

  // ─────────────────────────────────────────────
  // 🗺️ Monaco Mode Map / Mapeamento de Linguagens
  // ─────────────────────────────────────────────

  const modeMap = {
    JavaScript: "javascript",
    Python: "python",
    Java: "java",
    HTML: "html",
    XML: "xml",
    SVG: "xml",
    CSS: "css",
    "Batch (BAT/CMD)": "bat",
    Arduino: "cpp",
    JSON: "json",
    C: "c",
    "C++": "cpp",
    "C#": "csharp",
    SQL: "sql",
    Kotlin: "kotlin",
    ADB: "bat",
    SBV: "plaintext",
    VCF: "plaintext",
    Markdown: "markdown",
    Git: "plaintext",
    Texto: "plaintext",
    [t("text")]: "plaintext",
    [t("gitText")]: "plaintext",
    Rust: "rust",
    PowerShell: "powershell",
    "Comece a escrever seu código e veja a linguagem aqui!": "plaintext",
    "Start writing your code and see the language here!": "plaintext",
  };

  // ─────────────────────────────────────────────
  // 🔄 Auto Language Detection / Detecção Automática
  // ─────────────────────────────────────────────

  function updateLanguageDisplay(language) {
    if (!window.editor) return;

    const model = window.editor.getModel();
    if (!model) return;

    const display = document.querySelector("#code-language h4");
    currentDetectedLanguage = language;
    const isUrl = language === "Link (URL)";
    const rawUrl = isUrl
      ? (window.editor.getValue() || "").trim().replace(/[),.;!?]+$/, "")
      : "";
    const monacoLang =
      modeMap[language] ||
      ([t("text"), t("gitText"), t("startWriting")].includes(language)
        ? "plaintext"
        : null);
    const isPlainText = !monacoLang || ["plaintext", "markdown"].includes(monacoLang);
    const lineCount = model.getLineCount();
    const workspaceFile = window.darkStudioWorkspaceCurrentFile;
    const fileName =
      workspaceFile?.name ||
      workspaceFile?.fileName ||
      workspaceFile?.path?.split(/[\\/]/).filter(Boolean).pop() ||
      t("codeLanguageUntitled");
    const source = window.editor.getValue() || "";
    const characterCount = Array.from(source).length;
    const problemCount = monaco.editor.getModelMarkers({ resource: model.uri }).length;
    const templates = getSettingsSnapshot().settings.codeLanguage;
    const template = isPlainText ? templates.text : templates.code;
    const values = {
      problems: problemCount,
      language,
      lines: lineCount,
      characters: characterCount,
      filename: fileName,
    };
    const displayText = template.replace(/\{(problems|language|lines|characters|filename)\}/g, (_, key) => String(values[key]));

    if (display && display.textContent !== displayText)
      display.textContent = displayText;
    if (display) {
      display.title = isUrl ? rawUrl : displayText;
      display.dataset.detectedLanguage = language;
    }
    if (debuggerLauncher) {
      debuggerLauncher.hidden =
        !monacoLang || monacoLang === "plaintext" || monacoLang === "markdown";
    }

    if (monacoLang && model.getLanguageId() !== monacoLang) {
      monaco.editor.setModelLanguage(model, monacoLang);
    }
  }

  // ─────────────────────────────────────────────
  // ⚙️ Editor Initialization / Inicialização do Editor
  // ─────────────────────────────────────────────

  function initEditorEvents() {
    if (!window.editor) return;

    // Monaco já restaura o rascunho global; o Workspace restaura o arquivo ativo
    // no evento editor-ready, evitando aplicar o mesmo conteúdo duas vezes.
    // Detecta a linguagem inicial e configura a interface.
    updateUI();

    // Atualiza a interface quando o usuário digitar
    window.editor.onDidChangeModelContent(() => {
      scheduleCodeAnalysis();
    });

    // Workspace tabs/files replace the Monaco model without necessarily changing
    // the old model's content. Refresh the UI and media preview on model switches.
    window.editor.onDidChangeModel(() => {
      scheduleCodeAnalysis();
      requestAnimationFrame(() => {
        if (!window.editor) return;
        updateUI(
          window.editor.getValue(),
          detectLanguage(window.editor.getValue()),
        );
      });
    });

    monaco.editor.onDidChangeMarkers((resources) => {
      const activeModel = window.editor?.getModel();
      if (activeModel && resources.some((resource) => resource.toString() === activeModel.uri.toString())) {
        updateLanguageDisplay(currentDetectedLanguage);
      }
    });
  }

  let languageTimer = null;

  function scheduleCodeAnalysis() {
    clearTimeout(languageTimer);

    languageTimer = setTimeout(() => {
      if (!window.editor) return;
      const container = document.getElementById("Website-Container");
      const editorInput = document.getElementById("Editor-Input");
      if (
        container?.classList.contains("settings-active") ||
        container?.classList.contains("extensions-active") ||
        editorInput?.hidden
      ) return;

      const code = window.editor.getValue().trim();
      const language = detectLanguage(code);

      updateUI(code, language);
    }, 180);
  }

  /**
   * Atualiza a linguagem e a interface de mídia com base no código atual
   * Updates the language display and media UI based on current code
   */
  function updateUI(code, language) {
    // Se não foram fornecidos, obtém do editor
    if (code === undefined) {
      code = window.editor ? window.editor.getValue() : "";
    }

    if (language === undefined) {
      language = detectLanguage(code);
    }

    const workspaceFile = window.darkStudioWorkspaceCurrentFile;
    if (
      workspaceFile?.languageOverride &&
      workspaceFile.languageOverrideLabel
    ) {
      language = workspaceFile.languageOverrideLabel;
    } else {
      window.darkStudioWorkspaceSyncExtension?.(language);
    }

    updateLanguageDisplay(language);

    updateMediaPlayer(code);
  }

  // Permite que o Workspace atualize imediatamente a interface quando um arquivo
  // é aberto, sem depender apenas do debounce da análise de conteúdo.
  window.darkStudioRefreshEditorUI = () => updateUI();

  if (window.editor) {
    initEditorEvents();
  } else {
    window.addEventListener("darkstudio:editor-ready", initEditorEvents, {
      once: true,
    });
  }

  function getLinkSiteName(rawUrl) {
    let host = "";
    try {
      host = new URL(rawUrl).hostname.toLowerCase().replace(/^www\./, "");
    } catch {}
    const knownSites = [
      [/spotify\.com$/, "Spotify"],
      [/discord\.(?:com|gg)$/, "Discord"],
      [/youtube\.com$|youtu\.be$/, "YouTube"],
      [/github\.com$/, "GitHub"],
      [/gitlab\.com$/, "GitLab"],
      [/instagram\.com$/, "Instagram"],
      [/facebook\.com$/, "Facebook"],
      [/twitter\.com$|x\.com$/, "X"],
      [/tiktok\.com$/, "TikTok"],
      [/reddit\.com$/, "Reddit"],
      [/twitch\.tv$/, "Twitch"],
      [/steamcommunity\.com$|steampowered\.com$/, "Steam"],
      [/drive\.google\.com$|docs\.google\.com$|google\.com$/, "Google"],
      [/whatsapp\.com$|wa\.me$/, "WhatsApp"],
      [/telegram\.org$|t\.me$/, "Telegram"],
      [/soundcloud\.com$/, "SoundCloud"],
      [/musicbrainz\.org$/, "MusicBrainz"],
      [/pinterest\.com$/, "Pinterest"],
      [/linkedin\.com$/, "LinkedIn"],
      [/netflix\.com$/, "Netflix"],
      [/amazon\.[a-z.]+$/, "Amazon"],
      [/apple\.com$/, "Apple"],
      [/openai\.com$|chatgpt\.com$/, "OpenAI"],
    ];
    const known = knownSites.find(([pattern]) => pattern.test(host));
    if (known) return known[1];
    const firstLabel = host.split(".")[0] || host || "URL";
    return firstLabel.charAt(0).toUpperCase() + firstLabel.slice(1);
  }

  // ─────────────────────────────────────────────
  // 🧹 Remove código Markdown (inline e blocos)
  // ─────────────────────────────────────────────
  function isEditorSurfaceVisible() {
    const surface = document.getElementById("main-content");
    const editorInput = document.getElementById("Editor-Input");
    if (
      !surface ||
      surface.hidden ||
      editorInput?.hidden ||
      document
        .getElementById("Website-Container")
        ?.classList.contains("settings-active") ||
      document
        .getElementById("Website-Container")
        ?.classList.contains("extensions-active")
    )
      return false;
    const style = getComputedStyle(surface);
    const rect = surface.getBoundingClientRect();
    return (
      style.display !== "none" &&
      style.visibility !== "hidden" &&
      rect.width > 0 &&
      rect.height > 0
    );
  }

  function updateMediaPlayer(code) {
    const player = document.getElementById("mini-player");
    const list = document.getElementById("mini-player-list");
    if (!player || !list) return;
    // O mini-player é exclusivo do desktop; não cria iframes de mídia em celulares.
    if (isMobile === "Mobile") {
      player.hidden = true;
      player.classList.remove("visible");
      list.replaceChildren();
      return;
    }
    const enabled =
      localStorage.getItem("darkstudio-mini-players-enabled") !== "false";
    player.hidden = !enabled || !isEditorSurfaceVisible();

    const text = typeof code === "string" ? code.trim() : "";
    // Só cria mini-player para uma URL isolada ou marcação explícita de mídia.
    // URLs citadas em documentos de texto/código não devem abrir players sozinhas.
    const isStandaloneLink =
      currentDetectedLanguage === "Link (URL)" &&
      /^https?:\/\/\S+$/i.test(text);
    const hasExplicitMediaEmbed = /<(?:iframe|video|audio|embed)\b/i.test(text);
    if (!isStandaloneLink && !hasExplicitMediaEmbed) {
      player.hidden = true;
      player.classList.remove("visible");
      list.replaceChildren();
      return;
    }

    // URLs também podem estar no src de marcações de mídia coladas no editor.
    const urls = text.match(/https?:\/\/[^\s<>"']+/gi) || [];
    const embeds = [];
    const seen = new Set();

    for (const rawUrl of urls) {
      const cleanedUrl = rawUrl
        .replace(/[),.;!?]+$/, "")
        .replace(/&amp;/gi, "&");
      try {
        const url = new URL(cleanedUrl);
        const host = url.hostname.toLowerCase().replace(/^www\./, "");
        let embed = null;

        // YouTube links and pasted iframe src values.
        let videoId = "";
        if (host === "youtu.be")
          videoId = url.pathname.split("/").filter(Boolean)[0] || "";
        else if (
          [
            "youtube.com",
            "m.youtube.com",
            "music.youtube.com",
            "youtube-nocookie.com",
          ].includes(host)
        ) {
          if (url.pathname === "/watch")
            videoId = url.searchParams.get("v") || "";
          else {
            const match = url.pathname.match(
              /^\/(shorts|live|embed|v)\/([^/]+)/,
            );
            if (match) videoId = match[2];
          }
        }
        if (/^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
          const isShort = /^\/shorts\//.test(url.pathname);
          embed = {
            type: "youtube",
            profile: isShort ? "youtube:shorts" : "youtube:video",
            src:
              "https://www.youtube.com/embed/" +
              videoId +
              "?enablejsapi=1&origin=" +
              encodeURIComponent(location.origin) +
              "",
            ratio: isShort ? "9 / 16" : "16 / 9",
            width: isShort ? 300 : 480,
            height: isShort ? 533 : 270,
            title: "YouTube video player",
          };
        }

        // Spotify track/album/playlist/artist embeds; keep the official Spotify card.
        if (!embed) {
          const spotify = getSpotifyInfo(cleanedUrl);
          if (spotify)
            embed = {
              type: "spotify",
              profile: "spotify:" + spotify.type,
              src:
                "https://open.spotify.com/embed/" +
                spotify.type +
                "/" +
                spotify.id +
                "?utm_source=generator",
              height: 352,
              title: "Spotify Embed: " + spotify.type,
              spotify: spotify,
            };
        }

        // TikTok's documented inline player URL.
        if (!embed && host === "tiktok.com") {
          const match = url.pathname.match(/\/video\/(\d+)/);
          if (match)
            embed = {
              type: "tiktok",
              profile: "tiktok:video",
              src:
                "https://www.tiktok.com/player/v1/" +
                match[1] +
                "?autoplay=0&volume_control=1&music_info=1&description=1",
              ratio: "9 / 16",
              width: 338,
              height: 600,
              title: "TikTok video player",
            };
        }

        // Other platforms with documented iframe players.
        if (!embed && ["vimeo.com", "player.vimeo.com"].includes(host)) {
          const match = url.pathname.match(/(?:video\/)?(\d+)/);
          if (match)
            embed = {
              type: "vimeo",
              profile: "vimeo:video",
              src: "https://player.vimeo.com/video/" + match[1],
              ratio: "16 / 9",
              width: 480,
              height: 270,
              title: "Vimeo video player",
            };
        }
        if (!embed && host === "dailymotion.com") {
          const match = url.pathname.match(
            /\/(?:video|embed\/video)\/([a-zA-Z0-9]+)/,
          );
          if (match)
            embed = {
              type: "dailymotion",
              profile: "dailymotion:video",
              src: "https://www.dailymotion.com/embed/video/" + match[1],
              ratio: "16 / 9",
              width: 480,
              height: 270,
              title: "Dailymotion video player",
            };
        }
        if (!embed && host === "twitch.tv") {
          const clip = url.pathname.match(
            /^\/(?:[^/]+\/clip|clip)\/([A-Za-z0-9_-]+)/,
          );
          const video = url.pathname.match(/^\/videos\/(\d+)/);
          if (clip) {
            const parent = encodeURIComponent(location.hostname || "localhost");
            embed = {
              type: "twitch",
              profile: "twitch:clip",
              src:
                "https://clips.twitch.tv/embed?clip=" +
                clip[1] +
                "&parent=" +
                parent,
              ratio: "16 / 9",
              width: 480,
              height: 270,
              title: "Twitch clip player",
            };
          } else if (video) {
            const parent = encodeURIComponent(location.hostname || "localhost");
            embed = {
              type: "twitch",
              profile: "twitch:video",
              src:
                "https://player.twitch.tv/?video=" +
                video[1] +
                "&parent=" +
                parent,
              ratio: "16 / 9",
              width: 480,
              height: 270,
              title: "Twitch video player",
            };
          }
        }
        if (embed) {
          if (!seen.has(embed.src)) embeds.push(embed);
          seen.add(embed.src);
        }
      } catch {
        // Ignore malformed URLs and continue.
      }
    }

    // Any list of multiple media items becomes a vertical, TikTok-style feed.
    // The player shell itself is not resized when moving between tracks.
    list.classList.toggle("mini-player-tiktok-stack", embeds.length > 1);
    player.classList.toggle(
      "has-spotify-media",
      embeds.some((embed) => embed.type === "spotify"),
    );
    list.scrollTop = 0;
    list.replaceChildren(
      ...embeds.map((embed, index) => {
        const item = document.createElement("div");
        item.className = "mini-player-item " + embed.type;
        item.dataset.mediaProfile = embed.profile || embed.type + ":default";
        if (embed.ratio) item.style.aspectRatio = embed.ratio;
        // The player controls the item size. Do not freeze each media card to its
        // provider's default dimensions, otherwise resizing only changes the shell.
        item.style.width = "100%";
        item.style.height =
          embed.type === "spotify"
            ? embed.height
              ? embed.height + "px"
              : "152px"
            : "auto";
        item.style.flex = "0 0 auto";
        const iframe = document.createElement("iframe");
        iframe.src = embed.src;
        iframe.title = embed.title || embed.type + " player " + (index + 1);
        iframe.loading = "lazy";
        iframe.referrerPolicy =
          embed.type === "youtube"
            ? "strict-origin-when-cross-origin"
            : "strict-origin-when-cross-origin";
        iframe.allow =
          "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture; web-share";
        if (embed.height) iframe.style.height = embed.height + "px";
        iframe.style.width = "100%";
        iframe.style.height = "100%";
        iframe.style.display = "block";
        item.appendChild(iframe);
        if (embed.spotify) updateSpotifyTheme(embed.spotify);
        return item;
      }),
    );

    const playersEnabled =
      localStorage.getItem("darkstudio-mini-players-enabled") !== "false";
    player.hidden = !playersEnabled || !isEditorSurfaceVisible();
    player.classList.toggle(
      "visible",
      playersEnabled && isEditorSurfaceVisible() && embeds.length > 0,
    );
    // O controle antigo `toggle` não existe mais no HTML; o estado do player é controlado por `player.hidden` e pela configuração.
    // Re-read the media ratio immediately when switching workspace files.
    // Expanded layout is owned by the mini-player controller below.
    // Let the geometry controller resize only the embedded content to the
    // current shell dimensions; never reset the user's current player size.
    player.dispatchEvent(new CustomEvent("darkstudio:media-updated"));
    if (player.classList.contains("is-expanded")) {
      requestAnimationFrame(() => window.dispatchEvent(new Event("resize")));
    }
  }

  // Pause off-screen embeds. TikTok may ignore pause messages, so unload its
  // iframe when it leaves the active slot; restoring it reloads the video paused.
  function pauseMiniPlayerItem(item) {
    const iframe = item?.querySelector("iframe");
    if (!iframe) return;
    try {
      if (item.classList.contains("tiktok")) {
        if (!iframe.dataset.originalSrc)
          iframe.dataset.originalSrc = iframe.src;
        if (iframe.dataset.pausedByFeed !== "true") {
          iframe.contentWindow?.postMessage({ type: "pause" }, "*");
          iframe.contentWindow?.postMessage(
            JSON.stringify({ type: "pause" }),
            "*",
          );
          iframe.dataset.pausedByFeed = "true";
          iframe.src = "about:blank";
        }
      } else if (iframe.contentWindow) {
        if (item.classList.contains("youtube")) {
          iframe.contentWindow.postMessage(
            JSON.stringify({ event: "command", func: "pauseVideo", args: "" }),
            "*",
          );
        } else if (item.classList.contains("vimeo")) {
          iframe.contentWindow.postMessage({ method: "pause" }, "*");
        } else if (item.classList.contains("dailymotion")) {
          iframe.contentWindow.postMessage({ command: "pause" }, "*");
        }
      }
    } catch (error) {
      console.debug("Não foi possível pausar o mini-player anterior.", error);
    }
  }

  function activateMiniPlayerItem(item) {
    const iframe = item?.querySelector("iframe");
    if (!iframe || !item.classList.contains("tiktok")) return;
    if (iframe.dataset.pausedByFeed === "true" && iframe.dataset.originalSrc) {
      iframe.src = iframe.dataset.originalSrc;
      delete iframe.dataset.pausedByFeed;
    }
  }

  const miniPlayerList = document.getElementById("mini-player-list");
  miniPlayerList?.addEventListener(
    "scroll",
    (event) => {
      const list = event.currentTarget;
      if (!list.classList.contains("mini-player-tiktok-stack")) return;
      const items = [...list.querySelectorAll(".mini-player-item")];
      if (!items.length) return;
      const listTop = list.getBoundingClientRect().top;
      const activeIndex = items.reduce((bestIndex, item, index) => {
        const distance = Math.abs(item.getBoundingClientRect().top - listTop);
        const bestDistance = Math.abs(
          items[bestIndex].getBoundingClientRect().top - listTop,
        );
        return distance < bestDistance ? index : bestIndex;
      }, 0);
      items.forEach((item, index) => {
        if (index !== activeIndex) pauseMiniPlayerItem(item);
        else activateMiniPlayerItem(item);
      });
    },
    { passive: true },
  );

  // Make a wheel gesture advance exactly one media item, like a TikTok feed.
  // This operates on the scrollable list and keeps the outer player geometry intact.
  miniPlayerList?.addEventListener(
    "wheel",
    (event) => {
      const list = event.currentTarget;
      if (
        !list.classList.contains("mini-player-tiktok-stack") ||
        Math.abs(event.deltaY) < 2
      )
        return;
      const items = [...list.querySelectorAll(".mini-player-item")];
      if (!items.length) return;
      event.preventDefault();
      const listTop = list.getBoundingClientRect().top;
      const currentIndex = items.reduce((bestIndex, item, index) => {
        const distance = Math.abs(item.getBoundingClientRect().top - listTop);
        const bestDistance = Math.abs(
          items[bestIndex].getBoundingClientRect().top - listTop,
        );
        return distance < bestDistance ? index : bestIndex;
      }, 0);
      const nextIndex = Math.max(
        0,
        Math.min(items.length - 1, currentIndex + (event.deltaY > 0 ? 1 : -1)),
      );
      const nextItem = items[nextIndex];

      // Pause the currently visible media immediately, before the smooth scroll starts.
      // The scroll listener also pauses every item that is no longer active.
      if (nextIndex !== currentIndex) pauseMiniPlayerItem(items[currentIndex]);

      list.scrollTo({
        top: list.scrollTop + nextItem.getBoundingClientRect().top - listTop,
        behavior: "smooth",
      });
    },
    { passive: false },
  );

  const miniPlayerEnabledCheckbox = document.getElementById(
    "mini-player-enabled-checkbox",
  );
  if (miniPlayerEnabledCheckbox) {
    miniPlayerEnabledCheckbox.checked =
      localStorage.getItem("darkstudio-mini-players-enabled") !== "false";
    miniPlayerEnabledCheckbox.addEventListener("change", () => {
      localStorage.setItem(
        "darkstudio-mini-players-enabled",
        String(miniPlayerEnabledCheckbox.checked),
      );
      const player = document.getElementById("mini-player");
      if (player) {
        player.hidden = !miniPlayerEnabledCheckbox.checked;
        player.classList.toggle(
          "visible",
          miniPlayerEnabledCheckbox.checked &&
            Boolean(player.querySelector("iframe")),
        );
      }
    });
  }

  // Mini-player geometry: isolate player layout from the app grid and AI panel.
  (function initMiniPlayerMovement() {
    const player = document.getElementById("mini-player");
    const toolbar = document.getElementById("mini-player-toolbar");
    const expandButton = document.getElementById("mini-player-expand");
    const list = document.getElementById("mini-player-list");
    const editorSurface = document.getElementById("main-content");
    if (!player || !toolbar || !expandButton || !list || !editorSurface) return;

    // Platform defaults: Spotify keeps its compact width; short videos are portrait,
    // while standard YouTube and other landscape videos use 16:9.
    const DEFAULT = { width: 480, height: 270 };
    const positionKey = "darkstudio-mini-player-position";
    const sizeKey = "darkstudio-mini-player-size";
    let restoreRect = null;
    let drag = null;
    let resize = null;
    let suppressClick = false;

    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
    const getMedia = () => list.querySelector(".mini-player-item");
    // Each provider/content subtype owns an independent size preference.
    // A mixed feed gets its own profile, so it cannot overwrite a single-media size.
    const getMediaProfile = (item = getMedia()) => {
      const profiles = [...list.querySelectorAll(".mini-player-item")].map(
        (media) => media.dataset.mediaProfile || "generic:default",
      );
      if (profiles.length > 1) return "stack:" + profiles.join("+");
      return item?.dataset.mediaProfile || "generic:default";
    };
    const readSavedSizes = () => {
      try {
        const value = JSON.parse(localStorage.getItem(sizeKey) || "{}");
        return value && typeof value === "object" && !Array.isArray(value)
          ? value
          : {};
      } catch {
        return {};
      }
    };
    const getSavedSize = (item = getMedia()) => {
      const saved = readSavedSizes()[getMediaProfile(item)];
      if (
        !saved ||
        !Number.isFinite(saved.width) ||
        !Number.isFinite(saved.height) ||
        saved.width <= 0 ||
        saved.height <= 0
      )
        return null;
      return { width: saved.width, height: saved.height };
    };
    const getDefaultSize = () => {
      const item = getMedia();
      if (item?.classList.contains("spotify")) {
        const spotifyType = getMediaProfile(item).slice("spotify:".length);
        return { width: 340, height: spotifyType === "track" ? 80 : 352 };
      }
      if (item?.classList.contains("tiktok") || getRatio(item) < 1) {
        return { width: 119.25, height: 212 };
      }
      return { width: 212, height: 119.25 };
    };
    const getRatio = (item) => {
      if (!item) return 16 / 9;
      // Platform ratios must take precedence over a stale inline aspect-ratio.
      if (item.classList.contains("tiktok")) return 9 / 16;
      if (item.classList.contains("spotify")) return 1;
      const raw = (item.style.aspectRatio || "").replace(/\s/g, "");
      if (raw) {
        const [w, h] = raw.split("/").map(Number);
        if (w > 0 && h > 0) return w / h;
      }
      return 16 / 9;
    };
    const isExpanded = () => player.classList.contains("is-expanded");
    const SPOTIFY_HEIGHTS = [80, 152, 352];
    const isSpotify = () => Boolean(getMedia()?.classList.contains("spotify"));
    const isYouTube = (item = getMedia()) =>
      Boolean(item?.classList.contains("youtube"));
    const getMaxWidth = (width, item = getMedia()) =>
      isYouTube(item) ? Math.min(width, 340) : width;
    const getMinHeight = () => (isSpotify() ? 80 : 1);
    const getMaxHeight = (height) =>
      isSpotify() ? Math.min(height, 352) : height;
    const snapSpotifyHeight = (height, availableHeight) => {
      const options = SPOTIFY_HEIGHTS.filter(
        (value) => value <= availableHeight,
      );
      if (!options.length) return Math.max(1, availableHeight);
      return options.reduce((closest, value) =>
        Math.abs(value - height) < Math.abs(closest - height) ? value : closest,
      );
    };
    const setRect = (left, top, width, height, animate = true) => {
      if (!isExpanded()) {
        const cappedWidth = getMaxWidth(width);
        if (cappedWidth < width && !isSpotify())
          height = cappedWidth / (getRatio(getMedia()) || width / height);
        width = cappedWidth;
      }
      height = getMaxHeight(height);
      player.style.setProperty("position", "fixed", "important");
      player.style.setProperty("inset", "auto", "important");
      player.style.setProperty("left", Math.round(left) + "px", "important");
      player.style.setProperty("top", Math.round(top) + "px", "important");
      player.style.setProperty("right", "auto", "important");
      player.style.setProperty("bottom", "auto", "important");
      player.style.setProperty("width", Math.round(width) + "px", "important");
      player.style.setProperty(
        "height",
        Math.round(height) + "px",
        "important",
      );
      player.style.setProperty(
        "--mini-player-fit-width",
        Math.round(width) + "px",
      );
      player.style.setProperty(
        "--mini-player-fit-height",
        Math.round(height) + "px",
      );
      player.style.setProperty(
        "--mini-player-editor-left",
        Math.round(left) + "px",
      );
      player.style.setProperty(
        "--mini-player-editor-top",
        Math.round(top) + "px",
      );
      player.classList.toggle("mini-player-resizing", !animate);
      updateToolbarPlacement();
    };
    const refreshSpotifyEmbedsForLayout = () => {
      list
        .querySelectorAll(".mini-player-item.spotify iframe")
        .forEach((iframe) => {
          const src = iframe.getAttribute("src");
          if (!src) return;
          // Spotify chooses its internal compact/large layout during iframe load.
          // Recreate only the embed on fullscreen exit so it reads the restored size.
          const replacement = iframe.cloneNode(false);
          replacement.setAttribute("src", src);
          replacement.style.cssText = iframe.style.cssText;
          for (const attr of iframe.attributes) {
            if (attr.name !== "src" && attr.name !== "style") {
              replacement.setAttribute(attr.name, attr.value);
            }
          }
          iframe.replaceWith(replacement);
        });
    };

    const syncMiniPlayerContent = (width, height) => {
      height = getMaxHeight(height);
      const items = [...list.querySelectorAll(".mini-player-item")];
      items.forEach((item) => {
        item.style.setProperty("width", "100%", "important");
        item.style.setProperty(
          "height",
          Math.round(height) + "px",
          "important",
        );
        if (!item.classList.contains("spotify")) {
          const ratio = getRatio(item);
          item.style.aspectRatio = item.classList.contains("tiktok")
            ? "9 / 16"
            : item.style.aspectRatio || "16 / 9";
          const iframe = item.querySelector("iframe");
          if (iframe)
            iframe.style.setProperty(
              "aspect-ratio",
              ratio < 1 ? "9 / 16" : "16 / 9",
              "important",
            );
        }
        const iframe = item.querySelector("iframe");
        if (iframe) {
          iframe.style.setProperty("width", "100%", "important");
          iframe.style.setProperty(
            "height",
            Math.round(height) + "px",
            "important",
          );
        }
      });
      player.style.setProperty(
        "--mini-player-content-width",
        Math.round(width) + "px",
      );
      player.style.setProperty(
        "--mini-player-content-height",
        Math.round(height) + "px",
      );
    };

    player.addEventListener("darkstudio:media-updated", () => {
      requestAnimationFrame(() => {
        if (!player.isConnected) return;
        if (isExpanded()) {
          fitExpandedPlayer();
          return;
        }

        // Restore the last dimensions used for this exact provider/content profile.
        // A new profile receives its own platform default instead of inheriting another player's size.
        const bounds = getEditorBounds();
        const size = getSavedSize() || getDefaultSize();
        const minWidth = isSpotify() ? Math.min(340, bounds.width) : 1;
        const minHeight = isSpotify() ? Math.min(80, bounds.height) : 1;
        const width = clamp(
          size.width,
          minWidth,
          Math.max(minWidth, bounds.width),
        );
        const height = clamp(
          size.height,
          minHeight,
          Math.max(minHeight, bounds.height),
        );
        const current = player.getBoundingClientRect();
        const left = clamp(
          current.left,
          bounds.left,
          Math.max(bounds.left, bounds.right - width),
        );
        const top = clamp(
          current.top,
          bounds.top,
          Math.max(bounds.top, bounds.bottom - height),
        );
        setRect(left, top, width, height);
        syncMiniPlayerContent(width, height);
        savePosition();
      });
    });
    const savePosition = () => {
      const r = player.getBoundingClientRect();
      try {
        localStorage.setItem(
          positionKey,
          JSON.stringify({ left: r.left, top: r.top }),
        );
        const sizes = readSavedSizes();
        sizes[getMediaProfile()] = { width: r.width, height: r.height };
        localStorage.setItem(sizeKey, JSON.stringify(sizes));
      } catch {}
    };
    let captionRotationTimer = null;
    let captionChangeTimer = null;
    const stopCaptionRotation = () => {
      if (captionRotationTimer !== null)
        window.clearInterval(captionRotationTimer);
      if (captionChangeTimer !== null) window.clearTimeout(captionChangeTimer);
      captionRotationTimer = null;
      captionChangeTimer = null;
    };
    const addCaption = (portrait) => {
      let caption = player.querySelector(".mini-player-orientation-caption");
      if (!caption) {
        caption = document.createElement("div");
        caption.className = "mini-player-orientation-caption";
        caption.setAttribute("aria-live", "polite");
        caption.textContent = "DARKSTUDIO • MINI-PLAYER";
        player.appendChild(caption);
      }
      caption.classList.toggle("portrait", portrait);
      caption.classList.toggle("landscape", !portrait);
      const messages = portrait
        ? [
            "DARKSTUDIO • MINI-PLAYER",
            "FOQUE NO CÓDIGO • VÍDEO ATIVO",
            "ARRASTE PARA MOVER • CANTO PARA REDIMENSIONAR",
          ]
        : [
            "DARKSTUDIO • MINI-PLAYER",
            "VÍDEO ATIVO • EDITOR INDEPENDENTE",
            "ARRASTE PARA MOVER • CANTO PARA REDIMENSIONAR",
          ];
      if (captionRotationTimer === null) {
        let index = 0;
        caption.textContent = messages[index];
        // O timer existe somente enquanto o mini-player expandido exibe a legenda.
        captionRotationTimer = window.setInterval(() => {
          if (!caption.isConnected || !isExpanded()) {
            stopCaptionRotation();
            return;
          }
          index = (index + 1) % messages.length;
          caption.classList.add("is-changing");
          captionChangeTimer = window.setTimeout(() => {
            captionChangeTimer = null;
            if (!caption.isConnected || !isExpanded()) return;
            caption.textContent = messages[index];
            caption.classList.remove("is-changing");
          }, 140);
        }, 2600);
      }
    };
    const clearExpandedState = () => {
      stopCaptionRotation();
      editorSurface.classList.remove(
        "mini-player-fit-portrait",
        "mini-player-fit-landscape",
      );
      editorSurface.style.removeProperty("--mini-player-fit-width");
      editorSurface.style.removeProperty("--mini-player-fit-height");
      player.classList.remove(
        "is-expanded-portrait",
        "is-expanded-landscape",
        "mini-player-resizing",
      );
      player.querySelector(".mini-player-orientation-caption")?.remove();
      player
        .querySelectorAll(".mini-player-caution-tape")
        .forEach((el) => el.remove());
    };
    const getEditorBounds = () => {
      const r = editorSurface.getBoundingClientRect();
      return {
        left: r.left,
        top: r.top,
        right: r.right,
        bottom: r.bottom,
        width: r.width,
        height: r.height,
      };
    };
    const updateToolbarPlacement = () => {
      if (!toolbar || !player.isConnected) return;
      const bounds = getEditorBounds();
      const rect = player.getBoundingClientRect();
      const toolbarHeight = toolbar.getBoundingClientRect().height || 30;
      const gap = 6;
      const requiredSpace = toolbarHeight + gap;
      const roomAbove = rect.top - bounds.top >= requiredSpace;
      const roomBelow = bounds.bottom - rect.bottom >= requiredSpace;

      // Keep the toolbar outside the video with a small visual gap.
      // Prefer below; move it above only when the lower space is insufficient.
      const placeBelow = roomBelow;
      const placeAbove = !roomBelow && roomAbove;
      const canPlace = placeBelow || placeAbove;
      player.classList.toggle("mini-player-toolbar-above", placeAbove);
      player.classList.toggle("mini-player-toolbar-below", placeBelow);
      player.classList.toggle("mini-player-toolbar-hidden", !canPlace);
    };
    const fitExpandedPlayer = () => {
      if (!isExpanded()) return;
      const item = getMedia();
      if (!item) return;
      const bounds = getEditorBounds();
      if (item.classList.contains("spotify")) {
        const width = bounds.width;
        const height = Math.min(80, bounds.height);
        player.classList.remove(
          "is-expanded-portrait",
          "is-expanded-landscape",
        );
        const left = bounds.left;
        const top = Math.max(bounds.top, bounds.bottom - height);
        setRect(left, top, width, height);
        syncMiniPlayerContent(width, height);
        return;
      }
      const ratio = getRatio(item);
      const portrait = ratio < 1;
      // Expanded portrait videos use the editor height, capped by both editor dimensions.
      // Keep them aligned to the right edge and preserve their native aspect ratio.
      const width = Math.max(1, Math.min(bounds.width, bounds.height * ratio));
      const height = Math.max(1, Math.min(bounds.height, width / ratio));
      const fittedWidth = Math.min(width, height * ratio);
      const fittedHeight = fittedWidth / ratio;
      player.classList.toggle("is-expanded-portrait", portrait);
      player.classList.toggle("is-expanded-landscape", !portrait);
      const left = portrait
        ? clamp(
            bounds.right - fittedWidth,
            bounds.left,
            bounds.right - fittedWidth,
          )
        : clamp(bounds.left, bounds.left, bounds.right - fittedWidth);
      const top = clamp(bounds.top, bounds.top, bounds.bottom - fittedHeight);
      setRect(left, top, fittedWidth, fittedHeight);
      syncMiniPlayerContent(fittedWidth, fittedHeight);
      addCaption(portrait);
      devLog("layout expanded", {
        media: item.className,
        portrait,
        ratio,
        editor: {
          width: Math.round(bounds.width),
          height: Math.round(bounds.height),
        },
        player: {
          left: Math.round(left),
          top: Math.round(top),
          width: Math.round(fittedWidth),
          height: Math.round(fittedHeight),
        },
      });
    };

    try {
      const savedPos = JSON.parse(localStorage.getItem(positionKey) || "null");
      const savedSize = JSON.parse(localStorage.getItem(sizeKey) || "null");
      const bounds = editorSurface.getBoundingClientRect();
      // Start with a platform-appropriate aspect ratio. Only Spotify has a 340px minimum width.
      const defaultSize = getDefaultSize();
      const minWidth = isSpotify() ? Math.min(340, bounds.width) : 1;
      const minHeight = isSpotify() ? Math.min(80, bounds.height) : 1;
      const width = clamp(
        defaultSize.width,
        minWidth,
        Math.max(minWidth, bounds.width),
      );
      const height = clamp(
        defaultSize.height,
        minHeight,
        Math.max(minHeight, bounds.height),
      );
      const left = clamp(
        Number(savedPos?.left) || bounds.left,
        bounds.left,
        Math.max(bounds.left, bounds.right - width),
      );
      const top = clamp(
        Number(savedPos?.top) || bounds.top,
        bounds.top,
        Math.max(bounds.top, bounds.bottom - height),
      );
      setRect(left, top, width, height);
      syncMiniPlayerContent(width, height);
    } catch {}

    expandButton.addEventListener("click", () => {
      if (suppressClick) {
        suppressClick = false;
        return;
      }
      if (!isExpanded()) {
        const r = player.getBoundingClientRect();
        restoreRect = {
          left: r.left,
          top: r.top,
          width: r.width,
          height: r.height,
        };
        player.classList.add("is-expanded");
        expandButton.textContent = "↙";
        expandButton.title = "Restaurar mini-player";
        expandButton.setAttribute("aria-label", "Restaurar mini-player");
        requestAnimationFrame(() => requestAnimationFrame(fitExpandedPlayer));
      } else {
        clearExpandedState();
        player.classList.remove("is-expanded");
        const r = restoreRect || { left: 20, top: 90, ...getDefaultSize() };
        const bounds = editorSurface.getBoundingClientRect();
        const restoredWidth = isSpotify()
          ? Math.max(
              Math.min(340, bounds.width),
              Math.min(r.width, bounds.width),
            )
          : Math.min(r.width, bounds.width);
        const restoredHeight = Math.min(getMaxHeight(r.height), bounds.height);
        setRect(
          clamp(
            r.left,
            bounds.left,
            Math.max(bounds.left, bounds.right - restoredWidth),
          ),
          clamp(
            r.top,
            bounds.top,
            Math.max(bounds.top, bounds.bottom - restoredHeight),
          ),
          restoredWidth,
          restoredHeight,
        );
        expandButton.textContent = "⛶";
        expandButton.title = "Expandir mini-player";
        expandButton.setAttribute("aria-label", "Expandir mini-player");
        // Expanded Spotify is forced to 80px. Restore the iframe/item dimensions
        // immediately and once layout has settled, without reloading the track.
        syncMiniPlayerContent(restoredWidth, restoredHeight);
        // Force Spotify to recalculate its internal compact/large layout at the
        // restored dimensions. Spotify may restart the current embed on reload.
        refreshSpotifyEmbedsForLayout();
        requestAnimationFrame(() => {
          if (!isExpanded()) {
            const restored = player.getBoundingClientRect();
            syncMiniPlayerContent(restored.width, restored.height);
          }
        });
        restoreRect = null;
        savePosition();
        devLog("layout restored", player.getBoundingClientRect().toJSON());
      }
    });

    // Drag the floating player from its toolbar. In expanded mode, drag from the expand/restore
    // control; route pointer movement through window so capture remains reliable over iframes.
    const startDrag = (event, handle) => {
      if (
        event.button !== 0 ||
        (handle === toolbar && event.target.closest("button"))
      )
        return;
      if (handle === toolbar && isExpanded()) return;
      if (handle === expandButton && !isExpanded()) return;
      const r = player.getBoundingClientRect();
      drag = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        left: r.left,
        top: r.top,
        width: r.width,
        height: r.height,
        handle,
      };
      try {
        handle.setPointerCapture?.(event.pointerId);
      } catch {}
      handle.style.touchAction = "none";
      player.classList.add("mini-player-dragging");
      event.preventDefault();
      event.stopPropagation();
      devLog("drag start", {
        expanded: isExpanded(),
        left: r.left,
        top: r.top,
      });
    };
    const moveDrag = (event) => {
      if (!drag || drag.id !== event.pointerId) return;
      const dx = event.clientX - drag.x,
        dy = event.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 3) {
        suppressClick = true;
        if (isExpanded() && isSpotify()) {
          clearExpandedState();
          player.classList.remove("is-expanded");
          restoreRect = null;
          expandButton.textContent = "⛶";
          expandButton.title = "Expandir mini-player";
          expandButton.setAttribute("aria-label", "Expandir mini-player");
        }
      }
      const bounds = editorSurface.getBoundingClientRect();
      const left = clamp(
        drag.left + dx,
        bounds.left,
        Math.max(bounds.left, bounds.right - drag.width),
      );
      const top = clamp(
        drag.top + dy,
        bounds.top,
        Math.max(bounds.top, bounds.bottom - drag.height),
      );
      setRect(left, top, drag.width, drag.height, false);
      if (isExpanded()) {
        player.style.setProperty(
          "--mini-player-editor-left",
          Math.round(left) + "px",
        );
        player.style.setProperty(
          "--mini-player-editor-top",
          Math.round(top) + "px",
        );
      }
      event.preventDefault();
    };
    const endDrag = (event) => {
      if (!drag || drag.id !== event.pointerId) return;
      drag = null;
      player.classList.remove("mini-player-dragging", "mini-player-resizing");
      savePosition();
      devLog("drag end", player.getBoundingClientRect().toJSON());
      if (suppressClick)
        window.setTimeout(() => {
          suppressClick = false;
        }, 100);
    };
    toolbar.addEventListener("pointerdown", (e) => startDrag(e, toolbar));
    window.addEventListener("pointermove", moveDrag, { passive: false });
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);
    window.addEventListener("resize", updateToolbarPlacement);
    if (typeof ResizeObserver === "function") {
      const toolbarPlacementObserver = new ResizeObserver(
        updateToolbarPlacement,
      );
      toolbarPlacementObserver.observe(editorSurface);
      toolbarPlacementObserver.observe(player);
    }

    // Resize from every edge/corner, always clamped to the editor's visible rectangle.
    // Spotify is intentionally free-form; other embeds preserve their platform aspect ratio.
    const resizeHandles = [
      ...player.querySelectorAll(".mini-player-resize-handle[data-resize]"),
    ];
    resizeHandles.forEach((resizeHandle) => {
      resizeHandle.addEventListener("pointerdown", (event) => {
        if (event.button !== 0) return;
        const r = player.getBoundingClientRect();
        const bounds = editorSurface.getBoundingClientRect();
        resize = {
          id: event.pointerId,
          direction: resizeHandle.dataset.resize,
          x: event.clientX,
          y: event.clientY,
          left: r.left,
          top: r.top,
          width: r.width,
          height: r.height,
          ratio: getRatio(getMedia()),
          free: Boolean(getMedia()?.classList.contains("spotify")),
          bounds: {
            left: bounds.left,
            top: bounds.top,
            right: bounds.right,
            bottom: bounds.bottom,
          },
        };
        try {
          resizeHandle.setPointerCapture?.(event.pointerId);
        } catch {}
        player.classList.add("mini-player-resizing");
        event.preventDefault();
        event.stopPropagation();
        devLog("resize start", {
          direction: resize.direction,
          width: r.width,
          height: r.height,
          free: resize.free,
        });
      });
    });
    const moveResize = (event) => {
      if (!resize || resize.id !== event.pointerId) return;
      const { direction, bounds } = resize;
      const dx = event.clientX - resize.x;
      const dy = event.clientY - resize.y;
      let left = resize.left,
        top = resize.top;
      let right = resize.left + resize.width,
        bottom = resize.top + resize.height;
      if (direction.includes("w")) left += dx;
      if (direction.includes("e")) right += dx;
      if (direction.includes("n")) top += dy;
      if (direction.includes("s")) bottom += dy;

      // Apply the 340px minimum width only to Spotify; other media can resize smaller.
      // Preserve the opposite edge when resizing from the west/east handles.
      const minWidth = resize.free
        ? Math.min(340, bounds.right - bounds.left)
        : resize.ratio < 1
          ? Math.min(119, bounds.right - bounds.left)
          : 1;
      if (direction.includes("w")) {
        right = clamp(right, bounds.left + minWidth, bounds.right);
        left = clamp(left, bounds.left, right - minWidth);
      } else {
        left = clamp(left, bounds.left, bounds.right - minWidth);
        right = clamp(right, left + minWidth, bounds.right);
      }

      const minHeight = !resize.free && resize.ratio < 1 ? 212 : getMinHeight();
      top = clamp(top, bounds.top, bounds.bottom - minHeight);
      bottom = clamp(bottom, top + minHeight, bounds.bottom);
      let width = right - left;
      let height = bottom - top;

      if (!resize.free) {
        const ratio = resize.ratio || width / height;
        const widthDriven =
          direction.includes("e") || direction.includes("w")
            ? (!direction.includes("n") && !direction.includes("s")) ||
              Math.abs(dx) >= Math.abs(dy * ratio)
            : false;
        if (
          direction === "e" ||
          direction === "w" ||
          (direction.length === 2 && widthDriven)
        ) {
          height = width / ratio;
          if (direction.includes("n"))
            top = resize.top + resize.height - height;
          else bottom = top + height;
        } else {
          width = height * ratio;
          if (direction.includes("w"))
            left = resize.left + resize.width - width;
          else right = left + width;
        }
        // Re-clamp while preserving the aspect ratio inside the editor.
        if (width > bounds.right - left) {
          width = bounds.right - left;
          height = width / ratio;
          if (direction.includes("n"))
            top = resize.top + resize.height - height;
          else bottom = top + height;
        }
        if (height > bounds.bottom - top) {
          height = bounds.bottom - top;
          width = height * ratio;
          if (direction.includes("w"))
            left = resize.left + resize.width - width;
          else right = left + width;
        }
        if (isYouTube() && width > 340) {
          width = 340;
          height = width / ratio;
          if (direction.includes("w"))
            left = resize.left + resize.width - width;
          else right = left + width;
          if (direction.includes("n"))
            top = resize.top + resize.height - height;
          else bottom = top + height;
        }
        left = clamp(left, bounds.left, bounds.right - width);
        top = clamp(top, bounds.top, bounds.bottom - height);
      }
      if (resize.free) {
        // Calculate Spotify width directly from pointer movement. This avoids
        // fixed embed dimensions interfering with edge/corner resizing.
        const minWidth = Math.min(340, bounds.right - bounds.left);
        if (direction.includes("w")) {
          width = clamp(
            resize.width - dx,
            minWidth,
            resize.left + resize.width - bounds.left,
          );
          left = resize.left + resize.width - width;
        } else if (direction.includes("e")) {
          width = clamp(
            resize.width + dx,
            minWidth,
            bounds.right - resize.left,
          );
          left = resize.left;
        } else {
          width = resize.width;
          left = resize.left;
        }
        left = clamp(left, bounds.left, bounds.right - width);
      } else {
        // Non-Spotify media has no forced minimum width; keep only a 1px safety floor.
        width = clamp(width, 1, bounds.right - left);
      }

      height = clamp(height, getMinHeight(), bounds.bottom - top);
      if (isSpotify()) {
        height = snapSpotifyHeight(height, bounds.bottom - top);
        if (direction.includes("n")) top = bottom - height;
        else bottom = top + height;
        top = clamp(top, bounds.top, bounds.bottom - height);
        height = Math.min(height, bounds.bottom - top);
      }
      setRect(left, top, width, height, false);
      syncMiniPlayerContent(width, height);
      event.preventDefault();
    };
    const stopResize = (event) => {
      if (!resize || resize.id !== event.pointerId) return;
      resize = null;

      player.classList.remove("mini-player-resizing");
      savePosition();
      devLog("resize complete", player.getBoundingClientRect().toJSON());
    };
    window.addEventListener("pointermove", moveResize, { passive: false });
    window.addEventListener("pointerup", stopResize);
    window.addEventListener("pointercancel", stopResize);

    const syncPlayerVisibility = () => {
      const enabled =
        localStorage.getItem("darkstudio-mini-players-enabled") !== "false";
      const visible = enabled && isEditorSurfaceVisible();
      player.hidden = !visible;
      player.classList.toggle(
        "visible",
        visible && list.querySelector(".mini-player-item") !== null,
      );
      if (visible && isExpanded()) fitExpandedPlayer();
    };
    // Watch the editor and its ancestors so hiding the editor also hides the mini-player.
    const editorVisibilityObserver = new MutationObserver(syncPlayerVisibility);
    for (
      let node = editorSurface;
      node && node !== document.documentElement;
      node = node.parentElement
    ) {
      editorVisibilityObserver.observe(node, {
        attributes: true,
        attributeFilter: ["class", "style", "hidden"],
      });
    }

    // Recompute only on viewport/media changes, not on every AI panel/grid mutation.
    window.addEventListener("resize", () => {
      syncPlayerVisibility();
      const bounds = editorSurface.getBoundingClientRect();
      if (isExpanded()) fitExpandedPlayer();
      else {
        const r = player.getBoundingClientRect();
        const width = Math.max(
          Math.min(340, bounds.width),
          Math.min(r.width, bounds.width),
        );
        const height = Math.min(r.height, bounds.height);
        setRect(
          clamp(
            r.left,
            bounds.left,
            Math.max(bounds.left, bounds.right - width),
          ),
          clamp(
            r.top,
            bounds.top,
            Math.max(bounds.top, bounds.bottom - height),
          ),
          width,
          height,
        );
        syncMiniPlayerContent(width, height);
      }
    });
    new ResizeObserver(() => {
      const bounds = editorSurface.getBoundingClientRect();
      const r = player.getBoundingClientRect();
      if (isExpanded()) fitExpandedPlayer();
      else {
        const width = Math.max(
          Math.min(340, bounds.width),
          Math.min(r.width, bounds.width),
        );
        const height = Math.min(r.height, bounds.height);
        setRect(
          clamp(
            r.left,
            bounds.left,
            Math.max(bounds.left, bounds.right - width),
          ),
          clamp(
            r.top,
            bounds.top,
            Math.max(bounds.top, bounds.bottom - height),
          ),
          width,
          height,
        );
        syncMiniPlayerContent(width, height);
      }
    }).observe(editorSurface);
  })();

  // ─────────────────────────────────────────────
  // 💾 File Download / Download de Arquivo
  // ─────────────────────────────────────────────

  function downloadCurrentCode() {
    if (!window.editor) return;

    const code = window.editor.getValue();
    const language = detectLanguage(code);

    if (!code.trim()) {
      alert(t("codeEmpty"));
      return;
    }

    const extensionMap = {
      JavaScript: "js",
      Python: "py",
      Java: "java",
      HTML: "html",
      CSS: "css",
      "Batch (BAT/CMD)": "bat",
      Arduino: "ino",
      JSON: "json",
      C: "c",
      "C++": "cpp",
      "C#": "cs",
      SQL: "sql",
      Kotlin: "kt",
      SBV: "sbv",
      ADB: "bat",
      VCF: "vcf",
      Markdown: "md",
      Git: "git",
    };

    const extension = extensionMap[language] || "txt";
    const fileName = prompt(t("fileName"), t("defaultFile"));
    if (!fileName) return;

    const blob = new Blob([code], { type: "text/plain;charset=utf-8" });
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = `${fileName}.${extension}`;
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  }

  // ─────────────────────────────────────────────
  // ▶️ Execute Code / Executar Código
  // ─────────────────────────────────────────────

  let executorActive = false;

  function execute() {
    // =====================================================
    // VOLTAR PARA O EDITOR
    // =====================================================

    if (executorActive) {
      executorActive = false;

      if (executorPanel) {
        executorPanel.classList.remove("executor-visible");
      }

      if (editor) {
        editor.classList.remove("execution-active");
      }

      setTimeout(() => {
        if (!executorActive && executorOutput) {
          executorOutput.innerHTML = "";
        }

        if (!executorActive && executorPanel) {
          executorPanel.style.display = "none";
        }
      }, 300);

      return;
    }

    // =====================================================
    // OBTER CÓDIGO
    // =====================================================

    if (!window.editor) {
      console.error("DarkStudio: Monaco não encontrado.");
      return;
    }

    // Imported project files are previewed inside the existing sandboxed
    // executor. This keeps relative assets available without eval or access
    // to the DarkStudio page context.
    const projectPreview = window.getMindmapProjectPreview?.();
    if (projectPreview) {
      showExecutor();
      const iframe = createIsolatedFrame();
      iframe.title = "Prévia do projeto importado";
      iframe.srcdoc = projectPreview.html;
      iframe.addEventListener(
        "load",
        () => setTimeout(projectPreview.revoke, 60000),
        { once: true },
      );
      return;
    }

    const code = window.editor.getValue();
    const language = detectLanguage(code);

    if (!code.trim()) {
      alert(t("codeEmpty"));
      return;
    }

    // =====================================================
    // JAVASCRIPT
    // =====================================================

    if (language === "JavaScript") {
      if (!EXECUTOR_CONFIG.JavaScript) {
        alert(t("JSBlocked"));
        return;
      }

      showExecutor();

      executeIsolatedJavaScript(code);

      return;
    }

    // =====================================================
    // HTML
    // =====================================================

    if (language === "HTML" || language === "SVG") {
      if (!EXECUTOR_CONFIG.HTML) {
        alert(t("Errorhtmljs"));
        return;
      }

      showExecutor();

      executeIsolatedHTML(code);

      return;
    }

    alert(t("Errorhtmljs"));
  }

  // ─────────────────────────────────────────────
  // MOSTRA O EXECUTOR NA CÉLULA DO EDITOR
  // ─────────────────────────────────────────────

  function showExecutor() {
    if (!executorPanel || !executorOutput) {
      console.error(
        "DarkStudio Executor: #executor-panel ou #executor-output não encontrado.",
      );

      return;
    }

    executorActive = true;

    // limpa execução anterior
    executorOutput.innerHTML = "";

    // mostra o painel antes da animação
    executorPanel.style.display = "block";

    // força o navegador a reconhecer o display antes da animação
    requestAnimationFrame(() => {
      if (editor) {
        editor.classList.add("execution-active");
      }

      executorPanel.classList.add("executor-visible");
    });
  }

  // ─────────────────────────────────────────────
  // CRIA IFRAME SANDBOX
  // ─────────────────────────────────────────────

  function createIsolatedFrame() {
    const iframe = document.createElement("iframe");

    iframe.setAttribute("sandbox", "allow-scripts");

    iframe.setAttribute("title", "DarkStudio Executor");

    iframe.setAttribute("frameborder", "0");

    executorOutput.appendChild(iframe);

    return iframe;
  }

  // ─────────────────────────────────────────────
  // EXECUTOR JAVASCRIPT
  // ─────────────────────────────────────────────

  function executeIsolatedJavaScript(code) {
    const iframe = createIsolatedFrame();

    const safeCode = code.replace(/<\/script>/gi, "<\\/script>");

    iframe.srcdoc = `
<!doctype html>

<html>

<head>

<meta charset="utf-8">

<meta
  name="viewport"
  content="width=device-width, initial-scale=1"
/>

<style>

html,
body {

  margin: 0;
  padding: 0;

  width: 100%;
  height: 100%;

  background: #071012;

  color: #00ff88;

  font-family: monospace;

}

#output {

  width: 100%;
  height: 100%;

  box-sizing: border-box;

  padding: 16px;

  overflow: auto;

  white-space: pre-wrap;

}

.error {

  color: #ff6b6b;

}

</style>

</head>

<body>

<div id="output"></div>

<script>

(() => {

  const output =
    document.getElementById("output");


  function stringify(value) {

    if (typeof value === "string") {
      return value;
    }

    try {

      return JSON.stringify(
        value,
        null,
        2
      );

    } catch {

      return String(value);

    }

  }


  const originalLog =
    console.log;

  const originalWarn =
    console.warn;

  const originalError =
    console.error;


  console.log = (...args) => {

    originalLog(...args);

    output.textContent +=
      args.map(stringify).join(" ")
      + "\\n";

  };


  console.warn = (...args) => {

    originalWarn(...args);

    output.textContent +=
      "⚠️ "
      + args.map(stringify).join(" ")
      + "\\n";

  };


  console.error = (...args) => {

    originalError(...args);

    const line =
      document.createElement("div");

    line.className = "error";

    line.textContent =
      "❌ "
      + args.map(stringify).join(" ");

    output.appendChild(line);

  };


  window.onerror =
    (message, source, line, column, error) => {

      console.error(
        error?.stack || message
      );

      return true;

    };


  window.onunhandledrejection =
    (event) => {

      console.error(
        event.reason
      );

    };


  try {

    ${safeCode}

  } catch (error) {

    console.error(error);

  }

})();

<\/script>

</body>

</html>
`;
  }

  // ─────────────────────────────────────────────
  // EXECUTOR HTML
  // ─────────────────────────────────────────────

  // ─────────────────────────────────────────────
  // EXECUTOR HTML
  // ─────────────────────────────────────────────

  // ─────────────────────────────────────────────
  // EXECUTOR HTML
  // ─────────────────────────────────────────────

  function executeIsolatedHTML(code) {
    const iframe = createIsolatedFrame();

    iframe.srcdoc = `

<style>
/* =====================================================
   DARKSTUDIO DEFAULT HTML STYLE

   Apenas o padrão inicial.
   O CSS do usuário pode sobrescrever tudo.
   ===================================================== */

   html {
   color: #5d00ff;
   }
</style>
${code}

`;
  }

  // ─────────────────────────────────────────────

  window.execute = execute;

  // ─────────────────────────────────────────────
  // ⚙️ Config Panel / Painel de Configuração
  // ─────────────────────────────────────────────

  let settingsJsonDirty = false;
  let keysJsonDirty = false;
  const hasSettingsPendingChanges = () =>
    hasPendingSettingsChanges() ||
    settingsJsonDirty ||
    keysJsonDirty ||
    Boolean(window.darkStudioHasSpecialEditorChanges?.());

  const syncDesktopSettingsDirty = () => {
    window.darkStudioDesktop?.setSettingsDirty?.(hasSettingsPendingChanges());
  };
  window.darkStudioSyncSettingsDirty = syncDesktopSettingsDirty;

  async function applyPendingJsonEditors() {
    if (window.darkStudioHasSpecialEditorChanges?.()) {
      const savedSpecialFiles = await window.darkStudioSaveSpecialEditorFiles?.();
      if (savedSpecialFiles === false) {
        throw new Error("Não foi possível salvar settings.json ou keys.json no editor.");
      }
    }
    if (!settingsJsonDirty && !keysJsonDirty) {
      syncDesktopSettingsDirty();
      return;
    }
    const applySettings = settingsJsonDirty;
    const applyKeys = keysJsonDirty;
    const settingsText = document.getElementById("settings-json-editor")?.value || "";
    const keysText = document.getElementById("keys-json-editor")?.value || "";
    settingsJsonDirty = false;
    keysJsonDirty = false;
    try {
      if (applySettings) await replaceSettingsFromJson(settingsText);
      if (applyKeys) await replaceKeysFromJson(keysText);
    } catch (error) {
      settingsJsonDirty = applySettings;
      keysJsonDirty = applyKeys;
      window.darkStudioDesktop?.setSettingsDirty?.(true);
      throw error;
    }
  }

  window.addEventListener("beforeunload", (event) => {
    if (!hasSettingsPendingChanges()) return;
    event.preventDefault();
    event.returnValue = "";
  });

  async function config() {
    const opening = !WebsiteContainer.classList.contains("settings-active");
    if (opening && window.darkStudioHasSpecialEditorChanges?.()) {
      const resolved = await window.darkStudioResolveSpecialEditorFiles?.();
      if (resolved === false) return;
    }
    if (opening) beginSettingsSession();
    else if (hasSettingsPendingChanges()) {
      const choice = await window.darkStudioNotify?.choose?.(
        "Existem alterações pendentes nas configurações. O que deseja fazer?",
        [
          { label: "Salvar", value: "save", className: "is-primary" },
          { label: "Descartar", value: "discard", className: "is-secondary" },
          { label: "Continuar editando", value: "cancel", className: "is-secondary" },
        ],
        "save",
      );
      if (choice === "save") {
        try {
          await applyPendingJsonEditors();
          await saveSettingsSession();
        } catch (error) {
          window.darkStudioNotify?.alert?.("Falha ao salvar settings.json: " + error.message);
          return;
        }
      } else if (choice === "discard") {
        settingsJsonDirty = false;
        keysJsonDirty = false;
        discardSettingsSession();
        window.darkStudioDiscardSpecialEditorFiles?.();
        syncDesktopSettingsDirty();
      } else return;
    } else if (!opening) {
      settingsJsonDirty = false;
      keysJsonDirty = false;
      discardSettingsSession();
    }

    if (opening) {
      void import("./donations.js").catch((error) => {
        console.error("DarkStudio: não foi possível carregar as doações.", error);
      });
    }
    const wasExtensionsActive = WebsiteContainer.classList.contains("extensions-active");
    const extensionsPanel = document.getElementById("extensions-panel");
    const editorInput = document.getElementById("Editor-Input");
    const emptyState = document.getElementById("workspace-empty-state");
    const optionsPanel = document.getElementById("options");

    WebsiteContainer.classList.remove("extensions-active");
    if (extensionsPanel) extensionsPanel.hidden = true;
    window.darkStudioSettingsTransition = opening;

    if (opening) {
      const fileLauncher = document.getElementById("file-gutter-icon");
      const fileView = document.getElementById("file-manager-view");
      const fileAlreadySelected = fileLauncher?.getAttribute("aria-pressed") === "true";
      if (wasExtensionsActive && optionsPanel) optionsPanel.hidden = false;
      if (!fileAlreadySelected) fileLauncher?.click();
      else {
        if (optionsPanel) optionsPanel.hidden = false;
        if (fileView) fileView.hidden = false;
      }
    }

    configValue = opening;
    WebsiteContainer.classList.toggle("settings-active", opening);
    configMenu.hidden = !opening;
    try {
      localStorage.setItem(ACTIVE_WORKBENCH_VIEW_KEY, opening ? "settings" : "files");
    } catch {}
    window.darkStudioSettingsTransition = false;
    window.darkStudioWorkbenchViewChanged?.(opening ? "settings" : "settings-closed");
    if (editorInput) editorInput.hidden = opening || Boolean(emptyState && !emptyState.hidden);

    if (opening) {
      requestAnimationFrame(() => {
        if (!WebsiteContainer.classList.contains("settings-active")) return;
        try {
          const savedScrollTop = Number(localStorage.getItem(SETTINGS_SCROLL_KEY));
          configMenu.scrollTop = Number.isFinite(savedScrollTop) ? savedScrollTop : 0;
        } catch {
          configMenu.scrollTop = 0;
        }
      });
    } else {
      window.dispatchEvent(new Event("darkstudio:editor-requested"));
      requestAnimationFrame(() => window.editor?.layout());
    }
  }

  window.config = config;

  function syncSettingsControls(detail) {
    const preferences = detail?.settings?.preferences;
    if (!preferences) return;
    const assign = (selector, value) => {
      const element = document.querySelector(selector);
      if (!element) return;
      if (element.type === "checkbox") element.checked = Boolean(value);
      else if (value !== undefined && value !== null) element.value = String(value);
    };
    assign("#language-select", preferences["darkstudio-language"]);
    assign("#theme-select", preferences.theme);
    assign("#auto-fest-checkbox", preferences.autoTheme);
    assign("#wallpaper-colors-checkbox", preferences.wallpaperColorsEnabled);
    assign("#border-color-input", preferences.borderColor);
    assign("#accent-color-input", preferences.accentColor);
    assign("#bg-image-checkbox", preferences.bgEnabled);
    assign("#bg-blur-range", preferences.bgBlur);
    assign("#mini-player-enabled-checkbox", preferences["darkstudio-mini-players-enabled"]);
    assign("#system-now-playing-checkbox", preferences["system-now-playing-enabled"]);
    assign("#signature-input", preferences.signature);
    assign("#signature-font-url", preferences.signatureGoogleFont);
    assign("#dev-mode-checkbox", preferences.devMode);
    assign("#system-prompt-editor", preferences.nightcoder_system_prompt);
    assign("#auto-background-checkbox", preferences.autoBackground);
    assign("#empty-file-auto-delete-checkbox", preferences["darkstudio_empty_file_auto_delete_enabled"]);
    assign("#empty-file-auto-delete-minutes", preferences["darkstudio_empty_file_auto_delete_minutes"]);
    assign("#show-ghost-files-checkbox", preferences["show-ghost-files"]);
    assign("#code-language-code-template", detail.settings.codeLanguage?.code);
    assign("#code-language-text-template", detail.settings.codeLanguage?.text);

    const settingsJsonEditor = document.getElementById("settings-json-editor");
    const keysJsonEditor = document.getElementById("keys-json-editor");
    if (!settingsJsonDirty && settingsJsonEditor) settingsJsonEditor.value = JSON.stringify(detail.settings, null, 2);
    if (!keysJsonDirty && keysJsonEditor) keysJsonEditor.value = JSON.stringify(detail.keys || {}, null, 2);

    for (const field of document.querySelectorAll("[data-shortcut]")) {
      const action = field.dataset.shortcut;
      field.value = detail.keys?.shortcuts?.[action] ?? getShortcut(action);
    }

    const blurValue = document.getElementById("bg-blur-value");
    if (blurValue) blurValue.textContent = String(preferences.bgBlur ?? 10);
    document.documentElement.style.setProperty("--primary-color", preferences.borderColor || "#5d00ff");
    document.documentElement.style.setProperty("--secondary-color", preferences.accentColor || "#5d00ff");
    const background = document.getElementById("page-bg-img");
    if (background && preferences.bgImageData && background.src !== preferences.bgImageData) background.src = preferences.bgImageData;
    document.getElementById("page-bg")?.classList.toggle("enabled", Boolean(preferences.bgEnabled));
    if (currentDetectedLanguage) updateLanguageDisplay(currentDetectedLanguage);

    if (["external", "discarded", "json-editor"].includes(detail.source)) {
      if (preferences["darkstudio-language"] && preferences["darkstudio-language"] !== getCurrentLanguage()) {
        void loadLanguage(preferences["darkstudio-language"]).then(() => window.applyDarkStudioTranslations?.());
      }
    }
  }

  window.addEventListener("darkstudio:settingschange", (event) => syncSettingsControls(event.detail));

  document.getElementById("settings-json-editor")?.addEventListener("input", () => {
    settingsJsonDirty = true;
    window.darkStudioDesktop?.setSettingsDirty?.(true);
  });
  document.getElementById("keys-json-editor")?.addEventListener("input", () => {
    keysJsonDirty = true;
    window.darkStudioDesktop?.setSettingsDirty?.(true);
  });
  document.getElementById("settings-json-apply")?.addEventListener("click", async () => {
    settingsJsonDirty = false;
    try {
      await replaceSettingsFromJson(document.getElementById("settings-json-editor")?.value || "");
    } catch (error) {
      settingsJsonDirty = true;
      window.darkStudioDesktop?.setSettingsDirty?.(true);
      window.darkStudioNotify?.alert?.("settings.json inválido: " + error.message);
    }
  });
  document.getElementById("keys-json-apply")?.addEventListener("click", async () => {
    keysJsonDirty = false;
    try {
      await replaceKeysFromJson(document.getElementById("keys-json-editor")?.value || "");
    } catch (error) {
      keysJsonDirty = true;
      window.darkStudioDesktop?.setSettingsDirty?.(true);
      window.darkStudioNotify?.alert?.("keys.json inválido: " + error.message);
    }
  });

  for (const field of document.querySelectorAll("[data-shortcut]")) {
    field.addEventListener("change", () => {
      try {
        setShortcut(field.dataset.shortcut, field.value);
      } catch (error) {
        window.darkStudioNotify?.alert?.(error.message);
        field.value = getShortcut(field.dataset.shortcut);
      }
    });
  }
  document.getElementById("reset-shortcuts")?.addEventListener("click", () => resetShortcuts());
  for (const [kind, id] of [["code", "code-language-code-template"], ["text", "code-language-text-template"]]) {
    const field = document.getElementById(id);
    field?.addEventListener("change", () => {
      try {
        updateCodeLanguage(kind, field.value);
      } catch (error) {
        window.darkStudioNotify?.alert?.(error.message);
        field.value = getSettingsSnapshot().settings.codeLanguage[kind];
      }
    });
  }

  window.darkStudioDesktop?.onSettingsCloseRequested?.(async () => {
    let choice = "discard";
    if (hasSettingsPendingChanges()) {
      choice = await window.darkStudioNotify?.choose?.(
        "O DarkStudio não pode ser fechado enquanto houver alterações pendentes nas configurações.",
        [
          { label: "Salvar e fechar", value: "save", className: "is-primary" },
          { label: "Descartar e fechar", value: "discard", className: "is-secondary" },
          { label: "Continuar no aplicativo", value: "cancel", className: "is-secondary" },
        ],
        "save",
      );
    }
    if (choice === "save") {
      try {
        await applyPendingJsonEditors();
        await saveSettingsSession();
      } catch (error) {
        window.darkStudioNotify?.alert?.("Falha ao salvar settings.json: " + error.message);
        return;
      }
    } else if (choice === "discard") {
      settingsJsonDirty = false;
      keysJsonDirty = false;
      discardSettingsSession();
      window.darkStudioDiscardSpecialEditorFiles?.();
      syncDesktopSettingsDirty();
    } else return;
    await window.darkStudioDesktop.resolveSettingsClose?.();
  });

  window.addEventListener("darkstudio:settingsexternalchange", () => {
    window.darkStudioNotify?.alert?.("Os arquivos settings.json/keys.json foram alterados externamente enquanto existem alterações pendentes.");
  });

  configMenu?.addEventListener(
    "scroll",
    () => {
      if (!WebsiteContainer.classList.contains("settings-active")) return;
      clearTimeout(settingsScrollSaveTimer);
      settingsScrollSaveTimer = window.setTimeout(() => {
        try {
          localStorage.setItem(
            SETTINGS_SCROLL_KEY,
            String(configMenu.scrollTop),
          );
        } catch {}
      }, 160);
    },
    { passive: true },
  );

  // O editor de prompt só precisa do módulo NightCoder quando sua seção é expandida.
  const aiSettingsDetails = [
    ...document.querySelectorAll("#config details.settings-tree"),
  ].find((details) => details.querySelector('summary[data-i18n="aiHeading"]'));
  aiSettingsDetails?.addEventListener("toggle", () => {
    if (aiSettingsDetails.open) void window.darkStudioLoadNightCoder?.();
  });

  setupPanelResizers(
    WebsiteContainer,
    () => {
      chatOpen = true;
      window.dispatchEvent(new Event("darkstudio:chat-opening"));
      void window.darkStudioLoadNightCoder?.();
      syncNightCoderLauncher(true);
    },
    () => closeChatPanel(),
  );

  // ─────────────────────────────────────────────
  // ⚙️ Shortcuts / Atalhos
  // ─────────────────────────────────────────────

  document.addEventListener("keydown", function (e) {
    if (matchesShortcut(e, getShortcut("toggleSettings"))) {
      e.preventDefault(); // impede o comportamento padrão do browser
      config(); // chama sua função
    }
  });

  function matchesShortcut(event, shortcut, allowShiftVariant = false) {
    if (!shortcut) return false;
    const tokens = shortcut.split("+").map((part) => part.trim().toLowerCase());
    const key = tokens.find((part) => !["ctrl", "control", "alt", "shift", "meta", "cmd"].includes(part));
    if (!key) return false;
    const expected = { ctrl: tokens.includes("ctrl") || tokens.includes("control"), alt: tokens.includes("alt"), shift: tokens.includes("shift"), meta: tokens.includes("meta") || tokens.includes("cmd") };
    const actualKey = key === "`" && event.code === "Backquote" ? "`" : event.key === " " ? "space" : event.key.toLowerCase();
    const normalizedKey = key === "comma" ? "," : key === "plus" ? "+" : key;
    const shiftMatches = allowShiftVariant && !expected.shift ? true : event.shiftKey === expected.shift;
    return actualKey === normalizedKey && event.ctrlKey === expected.ctrl && event.altKey === expected.alt && shiftMatches && event.metaKey === expected.meta;
  }

  // Ctrl+K U fecha somente as abas cujo conteúdo já está salvo.
  let editorShortcutChordArmed = false;
  let editorShortcutChordTimer = null;

  // Shortcuts used by the user's VS Code profile plus file-tab controls.
  document.addEventListener(
    "keydown",
    (e) => {
      if (e.repeat) return;
      const key = e.key.toLowerCase();
      const savedTabsShortcut = getShortcut("closeSavedTabs").split(/\s+/);

      if (editorShortcutChordArmed) {
        editorShortcutChordArmed = false;
        clearTimeout(editorShortcutChordTimer);
        if (savedTabsShortcut[1] && matchesShortcut(e, savedTabsShortcut[1])) {
          e.preventDefault();
          e.stopPropagation();
          window.darkStudioCloseSavedEditorTabs?.();
        }
        return;
      }

      if (savedTabsShortcut[0] && matchesShortcut(e, savedTabsShortcut[0])) {
        editorShortcutChordArmed = true;
        e.preventDefault();
        e.stopPropagation();
        editorShortcutChordTimer = window.setTimeout(() => {
          editorShortcutChordArmed = false;
        }, 1400);
        return;
      }
      if (
        matchesShortcut(e, getShortcut("gotoLine")) &&
        e.target instanceof Element &&
        e.target.closest("#Editor-Input, .monaco-editor")
      ) {
        e.preventDefault();
        e.stopPropagation();
        window.editor?.trigger("keyboard", "editor.action.gotoLine", null);
        return;
      }
      if (matchesShortcut(e, getShortcut("cycleEditorTab"))) {
        e.preventDefault();
        e.stopPropagation();
        window.darkStudioCycleEditorTab?.(e.shiftKey ? -1 : 1);
        return;
      }
      if (matchesShortcut(e, getShortcut("closeAllTabs"))) {
        e.preventDefault();
        e.stopPropagation();
        window.darkStudioCloseEditorTabs?.(true);
        return;
      }
      if (matchesShortcut(e, getShortcut("closeTab"))) {
        e.preventDefault();
        e.stopPropagation();
        window.darkStudioCloseEditorTabs?.(false);
        return;
      }
      if (matchesShortcut(e, getShortcut("openMindMap"))) {
        e.preventDefault();
        window.darkStudioSetActiveView?.("map");
        return;
      }
      if (matchesShortcut(e, getShortcut("openGitLens"))) {
        e.preventDefault();
        if (window.darkStudioDesktop?.isDesktop)
          void window.darkStudioOpenDesktopExtension?.("darkstudio.gitlens");
        else window.darkStudioSetActiveView?.("map");
        return;
      }
      if (matchesShortcut(e, getShortcut("openMapAlternative"))) {
        e.preventDefault();
        window.darkStudioSetActiveView?.("map");
        return;
      }
      if (matchesShortcut(e, getShortcut("openDebugger"))) {
        e.preventDefault();
        window.darkStudioSetActiveView?.("debugger");
      }
    },
    true,
  );

  document.addEventListener("keydown", async (e) => {
    if (matchesShortcut(e, getShortcut("saveCode"))) {
      e.preventDefault();
      e.stopPropagation();
      const specialSave = await window.darkStudioSaveSpecialEditorFile?.();
      if (specialSave !== null && specialSave !== undefined) return;
      downloadCurrentCode();
      return;
    }

    if (
      matchesShortcut(e, getShortcut("toggleTerminal")) &&
      window.darkStudioDesktop?.isDesktop
    ) {
      e.preventDefault();
      e.stopPropagation();
      window.dispatchEvent(new Event("darkstudio:toggle-terminal"));
      return;
    }

    if (matchesShortcut(e, getShortcut("executeCode"))) {
      e.preventDefault();
      execute();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.repeat) return;

    // Ctrl+I dentro do Monaco pertence ao assistente inline; não deve
    // também alternar o painel completo do NightCoder.
    if (
      e.target instanceof Element &&
      e.target.closest("#Editor-Input, .monaco-editor")
    )
      return;

    if (matchesShortcut(e, getShortcut("toggleNightCoder"))) {
      e.preventDefault();

      if (chat?.classList.contains("inline-mode")) {
        closeChatPanel();
        document.getElementById("Editor-Input")?.focus();
        return;
      }

      if (e.shiftKey) return;

      if (chatOpen) {
        closeChatPanel();
        document.getElementById("Editor-Input")?.focus();
      } else {
        openIntegratedChat();
      }
    }
  });

  // ─────────────────────────────────────────────
  // 🌐 Network Status / Status da Conexão
  // ─────────────────────────────────────────────

  let networkStatusTimer = null;
  let hadOfflineConnection = !navigator.onLine;

  function handleNetworkChange(isInitialCheck = false) {
    const aviso = document.getElementById("network-status");
    const login = document.getElementById("login");
    if (networkStatusTimer) clearTimeout(networkStatusTimer);

    if (!navigator.onLine && isMobile !== "Mobile") {
      hadOfflineConnection = true;
      if (getDevMode()) console.warn("🔴 " + t("offline"));
      if (aviso) {
        aviso.textContent = t("noInternet");
        aviso.classList.add("is-visible");
        aviso.setAttribute("aria-hidden", "false");
      }
      if (login) login.style.opacity = "0";
      return;
    }

    if (login) login.style.opacity = "1";
    if (
      !isInitialCheck &&
      hadOfflineConnection &&
      isMobile !== "Mobile" &&
      aviso
    ) {
      if (getDevMode()) console.log("🟢 " + t("online"));
      aviso.textContent = t("onInternet");
      aviso.classList.add("is-visible");
      aviso.setAttribute("aria-hidden", "false");
      networkStatusTimer = setTimeout(() => {
        aviso.classList.remove("is-visible");
        aviso.setAttribute("aria-hidden", "true");
      }, 1100);
    } else {
      aviso?.classList.remove("is-visible");
      aviso?.setAttribute("aria-hidden", "true");
    }
    hadOfflineConnection = false;
  }

  window.addEventListener("online", () => handleNetworkChange(false));
  window.addEventListener("offline", () => handleNetworkChange(false));
  handleNetworkChange(true);

  document.querySelectorAll("button").forEach((btn) => {
    btn.addEventListener("click", () => {
      btn.blur(); // remove o foco
    });
  });

  function renderSignatureText(text) {
    const label = signatureElement?.querySelector("#signature-text");
    if (label) label.textContent = text;
    else if (signatureElement) signatureElement.textContent = text;
  }

  function setSignature(text) {
    text = text.substring(0, 22);

    if (signatureInput) signatureInput.value = text;
    renderSignatureText(text);

    localStorage.setItem("signature", text);
  }

  const DEFAULT_SIGNATURE = "LUIZzz";

  const savedSignature = localStorage.getItem("signature");
  setSignature(savedSignature || DEFAULT_SIGNATURE);

  let signatureTimeout;

  if (signatureInput) {
    signatureInput.addEventListener("input", (event) => {
      const value = event.target.value.substring(0, 22);

      renderSignatureText(value || DEFAULT_SIGNATURE);
    });

    signatureInput.addEventListener("blur", () => {
      const value = signatureInput.value.trim();

      setSignature(value || DEFAULT_SIGNATURE);
    });
  }

  if (resetSignatureButton) {
    resetSignatureButton.addEventListener("click", () => {
      setSignature(DEFAULT_SIGNATURE);
    });
  }

  const SIGNATURE_FONT_STORAGE_KEY = "signatureGoogleFont";
  let signatureFontRequest = 0;
  let signatureFontStyle = null;
  const signatureFontObjectUrls = new Set();

  function parseGoogleFontInput(value) {
    let href = value.trim();
    if (!href) return null;

    if (/<link\b/i.test(href)) {
      const parsed = new DOMParser().parseFromString(href, "text/html");
      const fontLink = [...parsed.querySelectorAll("link[href]")].find((link) => {
        try {
          const url = new URL(link.href);
          return (
            url.protocol === "https:" &&
            url.hostname === "fonts.googleapis.com" &&
            url.pathname.startsWith("/css") &&
            url.searchParams.has("family")
          );
        } catch {
          return false;
        }
      });
      if (!fontLink) return null;
      href = fontLink.href;
    }

    try {
      const url = new URL(href);
      const family = url.searchParams.get("family")?.split(":")[0].trim();
      if (
        url.protocol !== "https:" ||
        url.hostname !== "fonts.googleapis.com" ||
        !url.pathname.startsWith("/css") ||
        !family ||
        !/^[\p{L}\p{N} _-]+$/u.test(family)
      ) {
        return null;
      }
      return { href: url.href, family };
    } catch {
      return null;
    }
  }

  function setSignatureFontStatus(messageKey) {
    if (!signatureFontStatus) return;
    signatureFontStatus.textContent = messageKey ? t(messageKey) : "";
    signatureFontStatus.hidden = !messageKey;
  }

  async function applySignatureFont(value) {
    const request = ++signatureFontRequest;
    const rawValue = value.trim();
    signatureFontInput?.setCustomValidity("");
    if (!rawValue) {
      signatureFontStyle?.remove();
      signatureFontStyle = null;
      signatureFontObjectUrls.forEach((url) => URL.revokeObjectURL(url));
      signatureFontObjectUrls.clear();
      document.documentElement.style.removeProperty("--signature-font-family");
      localStorage.removeItem(SIGNATURE_FONT_STORAGE_KEY);
      setSignatureFontStatus("");
      return;
    }

    const font = parseGoogleFontInput(rawValue);
    if (!font) {
      setSignatureFontStatus("signatureFontUrlInvalid");
      signatureFontInput?.setCustomValidity(t("signatureFontUrlInvalid"));
      console.error("DarkStudio: invalid Google Fonts URL or link snippet.");
      return;
    }

    setSignatureFontStatus("");
    signatureFontStyle?.remove();
    signatureFontObjectUrls.forEach((url) => URL.revokeObjectURL(url));
    signatureFontObjectUrls.clear();

    try {
      let cache = null;
      if ("caches" in window) cache = await caches.open("darkstudio-signature-fonts-v1");
      const fetchWithCache = async (url, options = {}) => {
        const cached = await cache?.match(url);
        if (cached) return cached;
        const response = await fetch(url, options);
        if (!response.ok) throw new Error(`Font request failed: ${response.status}`);
        if (cache) await cache.put(url, response.clone());
        return response;
      };

      const stylesheetResponse = await fetchWithCache(font.href, { cache: "force-cache" });
      let css = await stylesheetResponse.text();
      const fontUrls = [...css.matchAll(/url\((['"]?)(https:\/\/[^)'"]+)\1\)/g)].map(
        (match) => match[2],
      );

      for (const fontUrl of fontUrls) {
        const fontResponse = await fetchWithCache(fontUrl, { cache: "force-cache" });
        const blob = await fontResponse.blob();
        const objectUrl = URL.createObjectURL(blob);
        signatureFontObjectUrls.add(objectUrl);
        css = css.split(fontUrl).join(objectUrl);
      }

      if (request !== signatureFontRequest) return;
      signatureFontStyle = document.createElement("style");
      signatureFontStyle.dataset.signatureGoogleFont = "active";
      signatureFontStyle.textContent = css;
      document.head.appendChild(signatureFontStyle);
      document.documentElement.style.setProperty(
        "--signature-font-family",
        JSON.stringify(font.family),
      );
      localStorage.setItem(SIGNATURE_FONT_STORAGE_KEY, font.href);
    } catch (error) {
      if (request !== signatureFontRequest) return;
      setSignatureFontStatus("signatureFontUrlLoadError");
      console.error("DarkStudio: could not load Google Font stylesheet.", error);
    }
  }

  if (signatureFontInput) {
    const savedSignatureFont = localStorage.getItem(SIGNATURE_FONT_STORAGE_KEY);
    if (savedSignatureFont) {
      signatureFontInput.value = savedSignatureFont;
      applySignatureFont(savedSignatureFont);
    }
    signatureFontInput.addEventListener("change", () => {
      applySignatureFont(signatureFontInput.value);
    });
  }

  // ─────────────────────────────────────────────
  // 🖥️ Screen Size Check / Verificação de Tela
  // ─────────────────────────────────────────────

  // A interface agora se adapta a qualquer tamanho de janela; não bloquear
  // o site com uma camada modal ao redimensionar a janela.
  function checkScreenWidth() {
    document.getElementById("min-width-overlay")?.remove();
    if (document.body.dataset.prevOverflow !== undefined) {
      document.body.style.overflow = document.body.dataset.prevOverflow;
      delete document.body.dataset.prevOverflow;
    }
  }

  // Ajusta a altura do workspace para deixar 3 px antes do rodapé fixo.
  function syncWorkspacePanelHeight() {
    const options = document.getElementById("options");
    const footer = document.getElementById("workspace-footer");
    const workspaceContainer = document.getElementById("Website-Container");
    if (
      document.documentElement.classList.contains("mobile-device") &&
      window.innerWidth <= 700
    ) {
      workspaceContainer?.style.removeProperty("--workspace-height");
      return;
    }
    const contentPanel = [
      document.getElementById("main-content"),
      document.getElementById("config"),
      document.getElementById("mindmap-container"),
      document.getElementById("extensions-panel"),
    ].find((panel) => {
      if (!panel || getComputedStyle(panel).display === "none") return false;
      const rect = panel.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    });
    if (!options || !footer || !contentPanel) return;
    const containingBlock = footer.offsetParent;
    if (!containingBlock) return;
    const optionsRect = options.getBoundingClientRect();
    const parentRect = containingBlock.getBoundingClientRect();
    const launcherRail = document.getElementById("workspace-launcher-rail");
    const launcherRailRight =
      launcherRail?.getBoundingClientRect().right ?? optionsRect.left;
    footer.style.left = `${Math.max(0, launcherRailRight - parentRect.left + 8)}px`;

    const sizingContainer = workspaceContainer || containingBlock;
    const minimumHeight = Math.min(260, window.innerHeight);
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const currentContainerRect = sizingContainer.getBoundingClientRect();
      const contentRect = contentPanel.getBoundingClientRect();
      const footerRect = footer.getBoundingClientRect();
      const targetContentBottom = footerRect.top - 3;
      const heightAdjustment = targetContentBottom - contentRect.bottom;
      if (Math.abs(heightAdjustment) < 0.5) break;
      const nextHeight = Math.max(
        minimumHeight,
        currentContainerRect.height + heightAdjustment,
      );
      sizingContainer.style.setProperty(
        "--workspace-height",
        `${nextHeight}px`,
      );
    }

  }

  window.addEventListener("load", () => {
    checkScreenWidth();
    syncWorkspacePanelHeight();
    // Fonts and late panel styles can still change the footer height after
    // load; re-run once the layout settles so the content never overlaps it.
    requestAnimationFrame(() => {
      syncWorkspacePanelHeight();
      requestAnimationFrame(syncWorkspacePanelHeight);
    });
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => syncWorkspacePanelHeight()).catch(() => {});
    }
  });
  window.addEventListener("resize", () => {
    checkScreenWidth();
    syncWorkspacePanelHeight();
  });
  // The boot animation and the desktop Now Playing widget can change the
  // footer geometry after load, so re-measure whenever the layout settles.
  window.addEventListener(
    "darkstudio:workspace-layout",
    syncWorkspacePanelHeight,
  );
  const optionsResizeObserver = new ResizeObserver(syncWorkspacePanelHeight);
  const optionsPanel = document.getElementById("options");
  [
    optionsPanel,
    document.getElementById("main-content"),
    document.getElementById("config"),
    document.getElementById("mindmap-container"),
    document.getElementById("extensions-panel"),
    document.getElementById("workspace-footer"),
    document.getElementById("Website-Container"),
  ]
    .filter(Boolean)
    .forEach((panel) => optionsResizeObserver.observe(panel));
  syncWorkspacePanelHeight();

  // ─────────────────────────────────────────────
  // 🖼 Background image + blur controls
  // Adds a full-page background image element and settings
  // ─────────────────────────────────────────────

  function toggleBg(enable) {
    const pageBg = document.getElementById("page-bg");
    const pageBgImg = document.getElementById("page-bg-img");
    if (!pageBg) return;

    const hasImage =
      Boolean(pageBgImg?.getAttribute("src")?.trim()) &&
      pageBgImg.complete &&
      pageBgImg.naturalWidth > 0;

    pageBg.classList.toggle("active", Boolean(enable && hasImage));
  }

  let wallpaperColorStatusKey = "";

  function setWallpaperColorStatus(messageKey) {
    const status = document.getElementById("wallpaper-colors-status");
    if (!status) return;
    wallpaperColorStatusKey = messageKey || "";
    status.textContent = messageKey ? t(messageKey) : "";
    status.hidden = !messageKey;
  }

  window.addEventListener("darkstudio:languagechange", () => {
    setWallpaperColorStatus(wallpaperColorStatusKey);
  });

  function colorToHex(color) {
    return `#${color
      .map((channel) =>
        Math.max(0, Math.min(255, Math.round(channel)))
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")}`;
  }

  async function applyWallpaperColors() {
    const wallpaperColorsInput = document.getElementById(
      "wallpaper-colors-checkbox",
    );
    if (!wallpaperColorsInput?.checked) return;

    const root = document.documentElement;
    const storedPrimary =
      localStorage.getItem("wallpaperPrimaryColor") || "#5d00ff";
    const storedSecondary =
      localStorage.getItem("wallpaperSecondaryColor") || "#5d00ff";
    root.style.setProperty("--primary-color", storedPrimary);
    root.style.setProperty("--secondary-color", storedSecondary);
    const storedSecondaryRgb = storedSecondary.match(
      /^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i,
    );
    if (storedSecondaryRgb) {
      root.style.setProperty(
        "--secondary-rgb",
        `${parseInt(storedSecondaryRgb[1], 16)}, ${parseInt(storedSecondaryRgb[2], 16)}, ${parseInt(storedSecondaryRgb[3], 16)}`,
      );
    }

    const image = document.getElementById("page-bg-img");
    if (!image?.complete || !image.naturalWidth) {
      setWallpaperColorStatus("wallpaperColorsMissing");
      return;
    }

    try {
      await window.darkStudioLoadColorThief?.();
      if (
        !wallpaperColorsInput.checked ||
        typeof window.ColorThief !== "function"
      )
        return;
      const palette = new window.ColorThief().getPalette(image, 2);
      if (
        !Array.isArray(palette) ||
        !Array.isArray(palette[0]) ||
        palette[0].length < 3
      ) {
        throw new Error("Color Thief returned an invalid wallpaper palette.");
      }
      const primary = colorToHex(palette[0]);
      const secondaryRgb = palette[1] || palette[0];
      const secondary = colorToHex(secondaryRgb);

      localStorage.setItem("wallpaperPrimaryColor", primary);
      localStorage.setItem("wallpaperSecondaryColor", secondary);
      root.style.setProperty("--primary-color", primary);
      root.style.setProperty("--secondary-color", secondary);
      root.style.setProperty("--secondary-rgb", secondaryRgb.join(", "));
      setWallpaperColorStatus("");
    } catch (error) {
      console.error("Could not extract colors from the wallpaper:", error);
      setWallpaperColorStatus("wallpaperColorsError");
    }
  }

  function initBackgroundFeature() {
    const checkbox = document.getElementById("bg-image-checkbox");
    const fileInput = document.getElementById("bg-image-file");
    const range = document.getElementById("bg-blur-range");
    const valueSpan = document.getElementById("bg-blur-value");
    const pageBgImg = document.getElementById("page-bg-img");

    if (!checkbox) return; // nothing to do if UI not present

    // Load saved values
    const savedEnabled = localStorage.getItem("bgEnabled") === "true";
    const savedImg = localStorage.getItem("bgImageData") || "";
    const savedBlur = parseInt(localStorage.getItem("bgBlur") || "10", 10);

    pageBgImg?.addEventListener("load", () => {
      toggleBg(checkbox.checked);
      applyWallpaperColors();
    });
    pageBgImg?.addEventListener("error", () => {
      toggleBg(false);
      if (localStorage.getItem("wallpaperColorsEnabled") === "true") {
        setWallpaperColorStatus("wallpaperColorsError");
      }
    });
    checkbox.checked = savedEnabled;
    const needsWallpaperPalette =
      localStorage.getItem("wallpaperColorsEnabled") === "true";
    if ((savedEnabled || needsWallpaperPalette) && savedImg && pageBgImg)
      pageBgImg.src = savedImg;
    if (range) {
      range.value = savedBlur;
      if (valueSpan) valueSpan.textContent = String(savedBlur);
      document.documentElement.style.setProperty("--bg-blur", savedBlur + "px");
    }

    // Keep the wallpaper hidden until its image is ready; CSS hides it on the first paint.
    toggleBg(savedEnabled);

    checkbox.addEventListener("change", (e) => {
      const v = e.target.checked;
      localStorage.setItem("bgEnabled", String(v));
      if (v && savedImg && pageBgImg && !pageBgImg.getAttribute("src")) {
        pageBgImg.src = savedImg;
      }
      toggleBg(v);
    });

    if (fileInput) {
      fileInput.addEventListener("change", (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        if (f.type && !f.type.startsWith("image/")) {
          console.error("The selected background file is not an image.");
          if (localStorage.getItem("wallpaperColorsEnabled") === "true") {
            setWallpaperColorStatus("wallpaperColorsError");
          }
          return;
        }
        const reader = new FileReader();
        reader.onerror = () => {
          console.error(
            "Could not read the selected background image:",
            reader.error,
          );
          if (localStorage.getItem("wallpaperColorsEnabled") === "true") {
            setWallpaperColorStatus("wallpaperColorsError");
          }
        };
        reader.onload = () => {
          if (pageBgImg && typeof reader.result === "string") {
            pageBgImg.src = reader.result;
          }
          try {
            if (typeof reader.result === "string") {
              localStorage.setItem("bgImageData", reader.result);
            }
          } catch (err) {
            if (getDevMode())
              console.warn("Could not persist background image:", err);
          }
          // Auto-enable background when a new image is selected
          try {
            if (checkbox) {
              checkbox.checked = true;
              localStorage.setItem("bgEnabled", "true");
              toggleBg(true);
            }
          } catch (err) {
            if (getDevMode()) console.warn("Error enabling background:", err);
          }
        };
        reader.readAsDataURL(f);
      });
    }

    if (range) {
      range.addEventListener("input", (e) => {
        const r = e.target.value;
        if (valueSpan) valueSpan.textContent = r;
        document.documentElement.style.setProperty("--bg-blur", r + "px");
        localStorage.setItem("bgBlur", String(r));
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initBackgroundFeature);
  } else {
    initBackgroundFeature();
  }

  function fixLanguage() {
    const mindMapClear = document.getElementById("mindmap-clear");
    const mindMapConnect = document.getElementById("mindmap-connect");
    const mindMapAdd = document.getElementById("mindmap-add-files");
    const setLabel = (element, key) => {
      if (!element) return;
      const content = element.querySelector("[data-i18n]") || element;
      content.textContent = t(key);
    };
    setLabel(mindMapClear, "mindMapClear");
    setLabel(mindMapConnect, "mindMapConnect");
    setLabel(mindMapAdd, "mindMapAdd");

    document.querySelectorAll("[data-i18n]").forEach((element) => {
      element.textContent = t(element.dataset.i18n);
    });
    document.querySelectorAll("#send, #inline-send").forEach((button) => {
      button.textContent = t("send");
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
      element.placeholder = t(element.dataset.i18nPlaceholder);
    });
    document.querySelectorAll("[data-i18n-title]").forEach((element) => {
      element.title = t(element.dataset.i18nTitle);
    });
    document.querySelectorAll("[data-i18n-alt]").forEach((element) => {
      element.alt = t(element.dataset.i18nAlt);
    });
    document.querySelectorAll("[data-i18n-aria-label]").forEach((element) => {
      element.setAttribute("aria-label", t(element.dataset.i18nAriaLabel));
    });
    document.querySelectorAll("[data-i18n-content]").forEach((element) => {
      element.content = t(element.dataset.i18nContent);
    });

    const languageSelect = document.getElementById("language-select");
    if (languageSelect) languageSelect.value = getCurrentLanguage();
    document.documentElement.lang = getCurrentLanguage();
  }

  window.applyDarkStudioTranslations = fixLanguage;

  const languageSelect = document.getElementById("language-select");
  languageSelect?.addEventListener("change", async () => {
    await loadLanguage(languageSelect.value);
    localStorage.setItem("darkstudio-language", getCurrentLanguage());
    fixLanguage();
    handleNetworkChange();
    if (window.editor) {
      const currentCode = window.editor.getValue();
      updateLanguageDisplay(detectLanguage(currentCode));
    }
    window.dispatchEvent(new Event("darkstudio:languagechange"));
  });

  fixLanguage();

  const devModeCheckbox = document.getElementById("dev-mode-checkbox");
  devModeCheckbox.checked = getDevMode();

  // Ao mudar o checkbox
  devModeCheckbox.addEventListener("change", function () {
    const newValue = this.checked;
    setDevMode(newValue);
    console.log("Dev Mode atualizado:", getDevMode());
  });

  function saveCheckboxState() {
    localStorage.setItem("autoBackground", String(autoCheckbox.checked));
  }

  function loadCheckboxState() {
    const savedAuto = localStorage.getItem("autoBackground");

    if (savedAuto !== null) {
      autoCheckbox.checked = savedAuto === "true";
      autoBackground = autoCheckbox.checked;
    }

    if (devModeCheckbox) devModeCheckbox.checked = getDevMode();
  }

  loadCheckboxState();

  const seasonalThemeInput = document.getElementById("auto-fest-checkbox");
  const wallpaperColorsInput = document.getElementById(
    "wallpaper-colors-checkbox",
  );
  const seasonalThemeOption = document.getElementById("seasonal-theme-option");
  const wallpaperColorsOption = document.getElementById(
    "wallpaper-colors-option",
  );
  const customColorSettings = document.getElementById("custom-color-settings");
  const savedSeasonalTheme = localStorage.getItem("autoTheme");
  const wallpaperColorsEnabled =
    localStorage.getItem("wallpaperColorsEnabled") === "true";

  if (seasonalThemeInput && savedSeasonalTheme !== null) {
    seasonalThemeInput.checked = savedSeasonalTheme === "true";
  }
  if (wallpaperColorsInput)
    wallpaperColorsInput.checked = wallpaperColorsEnabled;
  if (wallpaperColorsEnabled && seasonalThemeInput) {
    seasonalThemeInput.checked = false;
    localStorage.setItem("autoTheme", "false");
  }

  function updateAppearanceOptions() {
    const seasonalEnabled = Boolean(seasonalThemeInput?.checked);
    const wallpaperEnabled = Boolean(wallpaperColorsInput?.checked);
    if (seasonalThemeOption) seasonalThemeOption.hidden = wallpaperEnabled;
    if (wallpaperColorsOption) wallpaperColorsOption.hidden = seasonalEnabled;
    if (customColorSettings) {
      customColorSettings.hidden = seasonalEnabled || wallpaperEnabled;
    }
  }

  window.darkStudioUpdateAppearanceOptions = updateAppearanceOptions;

  function setBorderColor(color) {
    if (!color) return;
    document.documentElement.style.setProperty("--primary-color", color);
    localStorage.setItem("borderColor", color);
    if (borderColorInput) borderColorInput.value = color;
  }

  function setAccentColor(color) {
    if (!color) return;
    document.documentElement.style.setProperty("--secondary-color", color);
    const rgb = color.match(/^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i);
    if (rgb) {
      document.documentElement.style.setProperty(
        "--secondary-rgb",
        `${parseInt(rgb[1], 16)}, ${parseInt(rgb[2], 16)}, ${parseInt(rgb[3], 16)}`,
      );
    }
    localStorage.setItem("accentColor", color);
    if (accentColorInput) accentColorInput.value = color;
  }

  const savedBorderColor = localStorage.getItem("borderColor");
  const hasCustomBorderColor =
    savedBorderColor &&
    (localStorage.getItem("borderColorCustomized") === "true" ||
      !["#ff8a3d", "#683ab7"].includes(savedBorderColor.toLowerCase()));
  if (hasCustomBorderColor) {
    setBorderColor(savedBorderColor);
  } else {
    setBorderColor("#5d00ff");
  }

  const savedAccentColor = localStorage.getItem("accentColor");
  const hasCustomAccentColor =
    savedAccentColor &&
    (localStorage.getItem("accentColorCustomized") === "true" ||
      !["#ff6700", "#683ab7"].includes(savedAccentColor.toLowerCase()));
  if (hasCustomAccentColor) {
    setAccentColor(savedAccentColor);
  } else {
    setAccentColor("#5d00ff");
  }

  function applySavedCustomColors() {
    const border = localStorage.getItem("borderColor");
    const accent = localStorage.getItem("accentColor");
    const legacyDefaults = ["#ff8a3d", "#ff6700", "#683ab7"];
    setBorderColor(
      border && !legacyDefaults.includes(border.toLowerCase())
        ? border
        : "#5d00ff",
    );
    setAccentColor(
      accent && !legacyDefaults.includes(accent.toLowerCase())
        ? accent
        : "#5d00ff",
    );
  }

  updateAppearanceOptions();

  seasonalThemeInput?.addEventListener("change", () => {
    if (seasonalThemeInput.checked && wallpaperColorsInput) {
      wallpaperColorsInput.checked = false;
      localStorage.setItem("wallpaperColorsEnabled", "false");
      setWallpaperColorStatus("");
    }
    localStorage.setItem("autoTheme", String(seasonalThemeInput.checked));
    updateAppearanceOptions();
    if (!seasonalThemeInput.checked && !wallpaperColorsInput?.checked) {
      applySavedCustomColors();
    }
  });

  wallpaperColorsInput?.addEventListener("change", () => {
    localStorage.setItem(
      "wallpaperColorsEnabled",
      String(wallpaperColorsInput.checked),
    );
    if (wallpaperColorsInput.checked && seasonalThemeInput) {
      seasonalThemeInput.checked = false;
      localStorage.setItem("autoTheme", "false");
      seasonalThemeInput.dispatchEvent(new Event("change", { bubbles: true }));
    }
    updateAppearanceOptions();
    if (wallpaperColorsInput.checked) {
      const image = document.getElementById("page-bg-img");
      const savedBackground = localStorage.getItem("bgImageData") || "";
      if (savedBackground && image && !image.getAttribute("src"))
        image.src = savedBackground;
      if (image?.complete && image.naturalWidth) void applyWallpaperColors();
    } else {
      setWallpaperColorStatus("");
      applySavedCustomColors();
    }
  });

  const backgroundImage = document.getElementById("page-bg-img");
  if (backgroundImage?.complete && backgroundImage.naturalWidth) {
    applyWallpaperColors();
  }

  if (borderColorInput) {
    borderColorInput.addEventListener("input", (event) => {
      localStorage.setItem("borderColorCustomized", "true");
      setBorderColor(event.target.value);
    });
  }

  if (accentColorInput) {
    accentColorInput.addEventListener("input", (event) => {
      localStorage.setItem("accentColorCustomized", "true");
      setAccentColor(event.target.value);
    });
  }

  if (resetBorderColorButton) {
    resetBorderColorButton.addEventListener("click", () => {
      localStorage.setItem("borderColorCustomized", "true");
      setBorderColor("#5d00ff");
    });
  }

  if (resetAccentColorButton) {
    resetAccentColorButton.addEventListener("click", () => {
      localStorage.setItem("accentColorCustomized", "true");
      setAccentColor("#5d00ff");
    });
  }

  function getSpotifyInfo(url) {
    const match = url.match(
      /spotify\.com\/(?:intl-[^/]+\/)?(track|album|playlist|artist)\/([A-Za-z0-9]+)/,
    );

    if (!match) return null;

    return {
      type: match[1],
      id: match[2],
    };
  }

  async function updateSpotifyTheme(spotify) {
    try {
      // Obtém informações da música pelo oEmbed
      const oembed = await fetch(
        `https://open.spotify.com/oembed?url=https://open.spotify.com/${spotify.type}/${spotify.id}`,
      );

      if (!oembed.ok) throw new Error("Spotify oEmbed falhou.");

      const meta = await oembed.json();

      const title = meta.title;

      // Pesquisa no iTunes
      const response = await fetch(
        `https://itunes.apple.com/search?term=${encodeURIComponent(title)}&entity=song&limit=1`,
      );

      if (!response.ok) throw new Error("iTunes Search falhou.");

      const data = await response.json();

      if (!data.results?.length) {
        throw new Error("Música não encontrada.");
      }

      // pega a capa em resolução maior
      const cover = data.results[0].artworkUrl100.replace(
        /100x100[^/]*/,
        "600x600bb",
      );

      console.log("Capa encontrada:", cover);
      await applyThemeFromImage(cover);
    } catch (err) {
      console.error("Erro ao atualizar tema:", err);
    }
  }

  async function applyThemeFromImage(url) {
    try {
      await window.darkStudioLoadColorThief?.();
    } catch {
      return false;
    }
    return new Promise((resolve) => {
      const img = new Image();

      img.crossOrigin = "anonymous";
      img.referrerPolicy = "no-referrer";

      img.onload = () => {
        const savedAccent = localStorage.getItem("accentColor");
        const customAccent =
          localStorage.getItem("accentColorCustomized") === "true" ||
          Boolean(
            savedAccent &&
            !["#5d00ff", "#683ab7", "#ff6700"].includes(
              savedAccent.toLowerCase(),
            ),
          );
        if (
          document.getElementById("auto-fest-checkbox")?.checked ||
          localStorage.getItem("wallpaperColorsEnabled") === "true" ||
          customAccent
        ) {
          resolve(true);
          return;
        }

        try {
          const colorThief = new ColorThief();

          const color = colorThief.getColor(img);

          document.documentElement.style.setProperty(
            "--secondary-color",
            `rgb(${color.join(",")})`,
          );
          document.documentElement.style.setProperty(
            "--secondary-rgb",
            color.join(", "),
          );

          resolve(true);
        } catch (err) {
          console.error(err);
          resolve(false);
        }
      };

      img.onerror = () => resolve(false);

      img.src = url;
    });
  }
}
