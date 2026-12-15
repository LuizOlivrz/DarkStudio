// DarkStudio — Panel Resizers
// Redimensionamento pelas barras entre os painéis.

export function setupPanelResizers(WebsiteContainer, onChatOpen = () => {}) {
  const storedNumber = (key, fallback, minimum, maximum) => {
    const value = Number(localStorage.getItem(key));
    return Number.isFinite(value) && value >= minimum && value <= maximum ? value : fallback;
  };
  const compact = window.innerWidth <= 700;
  const optionMin = compact ? 116 : 148;
  const optionDefault = compact ? 126 : 160;
  const chatDefault = compact ? 310 : 350;
  const rail = document.getElementById("workspace-launcher-rail");
  const railWidth = () => rail?.getBoundingClientRect().width || 44;
  const chatMax = () => Math.max(310, WebsiteContainer.clientWidth - current("--options-width") - railWidth() - 12);
  const optionsMax = () => Math.max(optionMin, WebsiteContainer.clientWidth - (WebsiteContainer.classList.contains("with-chat") ? current("--chat-width") : 0) - railWidth() - 12);

  WebsiteContainer.style.setProperty("--options-width", `${storedNumber("darkstudio-options-width", optionDefault, optionMin, 360)}px`);
  WebsiteContainer.style.setProperty("--chat-width", `${storedNumber("darkstudio-chat-width", chatDefault, 310, 720)}px`);

  const editor = document.getElementById("main-content");
  const options = document.getElementById("options");
  const chat = document.getElementById("chat");
  if (!editor || !options || !chat) return;

  const current = variable => {
    const value = Number.parseFloat(getComputedStyle(WebsiteContainer).getPropertyValue(variable));
    return Number.isFinite(value) ? value : 0;
  };
  const optionsHandle = document.createElement("div");
  optionsHandle.className = "panel-resize-bar";
  optionsHandle.setAttribute("aria-hidden", "true");
  WebsiteContainer.appendChild(optionsHandle);

  const chatHandle = document.createElement("div");
  chatHandle.className = "panel-resize-bar";
  chatHandle.setAttribute("aria-hidden", "true");
  WebsiteContainer.appendChild(chatHandle);

  const editorPanels = [
    editor,
    document.getElementById("config"),
    document.getElementById("mindmap-container"),
    document.getElementById("extensions-panel")
  ];
  const visibleEditor = () => editorPanels.find(panel => {
    if (!panel || getComputedStyle(panel).display === "none") return false;
    const rect = panel.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  });

  const positionHandle = (handle, left, panelRect, visible, containerRect) => {
    if (!visible || !panelRect || !Number.isFinite(left)) {
      handle.hidden = true;
      return;
    }
    handle.hidden = false;
    handle.style.left = `${left - containerRect.left - WebsiteContainer.clientLeft - 2}px`;
    handle.style.top = `${panelRect.top - containerRect.top - WebsiteContainer.clientTop}px`;
    handle.style.height = `${panelRect.height}px`;
  };

  let lastResizedPanel = "chat";
  let workspaceSpaceState = null;

  const syncWorkspaceSpaceState = () => {
    const containerStyle = getComputedStyle(WebsiteContainer);
    const paddingLeft = Number.parseFloat(containerStyle.paddingLeft) || 0;
    const paddingRight = Number.parseFloat(containerStyle.paddingRight) || 0;
    const optionsRect = options.getBoundingClientRect();
    const chatRect = chat.getBoundingClientRect();
    const optionsVisible = !options.hidden && getComputedStyle(options).display !== "none" && optionsRect.width > 0;
    const chatVisible = WebsiteContainer.classList.contains("with-chat") && getComputedStyle(chat).display !== "none" && chatRect.width > 0;
    const optionsWidth = optionsVisible ? optionsRect.width : 0;
    const chatWidth = chatVisible ? chatRect.width : 0;
    const availableEditorWidth = Math.max(0,
      WebsiteContainer.clientWidth - paddingLeft - paddingRight - railWidth() - optionsWidth - chatWidth - 24
    );
    const minEditorWidth = compact ? 280 : 360;
    const constrained = availableEditorWidth < minEditorWidth;
    const priority = lastResizedPanel === "options" ? "options" : "chat";
    const mode = constrained ? priority : "balanced";
    const next = {
      mode,
      priority,
      constrained,
      collapseEditor: constrained,
      preferredPanel: constrained ? priority : "balanced",
      availableEditorWidth: Math.round(availableEditorWidth),
      minEditorWidth,
      optionsWidth: Math.round(optionsWidth),
      chatWidth: Math.round(chatWidth),
      optionsVisible,
      chatVisible,
    };
    WebsiteContainer.classList.toggle("ds-editor-space-constrained", constrained);
    WebsiteContainer.classList.toggle("ds-space-priority-options", constrained && priority === "options");
    WebsiteContainer.classList.toggle("ds-space-priority-chat", constrained && priority === "chat");
    WebsiteContainer.dataset.editorSpaceState = mode;
    WebsiteContainer.dataset.editorSpacePriority = next.preferredPanel;
    WebsiteContainer.style.setProperty("--ds-editor-available-width", `${next.availableEditorWidth}px`);
    window.darkStudioWorkspaceSpaceState = next;
    if (JSON.stringify(next) !== workspaceSpaceState) {
      workspaceSpaceState = JSON.stringify(next);
      window.dispatchEvent(new CustomEvent("darkstudio:workspace-space-change", { detail: next }));
    }
  };

  window.darkStudioGetWorkspaceSpaceState = () => ({ ...(window.darkStudioWorkspaceSpaceState || {}) });

  const updateHandles = () => {
    const containerRect = WebsiteContainer.getBoundingClientRect();
    const editorPanel = visibleEditor();
    const optionsRect = options.getBoundingClientRect();
    const editorRect = editorPanel?.getBoundingClientRect();
    const optionsGap = editorRect ? editorRect.left - optionsRect.right : 0;
    const optionsIsVisible = !options.hidden &&
      getComputedStyle(options).display !== "none" &&
      optionsRect.width > 0 &&
      optionsRect.height > 0;
    positionHandle(
      optionsHandle,
      optionsRect.right + optionsGap / 2,
      optionsRect,
      optionsIsVisible && optionsGap > 0,
      containerRect
    );

    const chatIsVisible = WebsiteContainer.classList.contains("with-chat") &&
      getComputedStyle(chat).display !== "none";
    const chatRect = chat.getBoundingClientRect();
    const chatGap = chatIsVisible && editorRect ? chatRect.left - editorRect.right : 0;
    const paddingRight = Number.parseFloat(getComputedStyle(WebsiteContainer).paddingRight || "0");
    const chatHandleCenter = chatIsVisible && editorRect
      ? editorRect.right + chatGap / 2
      : containerRect.left + WebsiteContainer.clientLeft + WebsiteContainer.clientWidth - paddingRight / 2;
    positionHandle(
      chatHandle,
      chatHandleCenter,
      chatIsVisible ? chatRect : editorRect,
      Boolean(editorRect) && (chatIsVisible ? chatGap > 0 : true),
      containerRect
    );
  };

  const layout = () => requestAnimationFrame(() => {
    window.editor?.layout();
    syncWorkspaceSpaceState();
    updateHandles();
  });

  const setOptionsWidth = value => {
    lastResizedPanel = "options";
    const clamped = Math.max(optionMin, Math.min(optionsMax(), value));
    WebsiteContainer.style.setProperty("--options-width", `${clamped}px`);
    localStorage.setItem("darkstudio-options-width", String(clamped));
    layout();
  };

  const setChatWidth = value => {
    const closed = WebsiteContainer.classList.contains("no-chat");
    const collapsed = WebsiteContainer.classList.contains("chat-resize-hidden");

    if (!closed && !collapsed && value <= 295) {
      // Reuse the original two-column layout when the chat is hidden,
      // so no empty third grid track or extra right-side gap remains.
      WebsiteContainer.classList.remove("with-chat", "chat-resize-hidden");
      WebsiteContainer.classList.add("no-chat");
      chat.style.display = "none";
      WebsiteContainer.style.setProperty("--chat-width", "310px");
      layout();
      return;
    }

    // Arrastar a borda do editor para dentro deve realmente abrir o chat,
    // não apenas alterar a largura de um painel que continua em display:none.
    if ((closed || collapsed) && value < 310) return;
    if (closed || collapsed) {
      chat.style.display = "flex";
      chat.style.pointerEvents = "auto";
      WebsiteContainer.classList.remove("no-chat", "chat-resize-hidden");
      WebsiteContainer.classList.add("with-chat");
      onChatOpen();
    }

    lastResizedPanel = "chat";
    const clamped = Math.max(310, Math.min(chatMax(), value));
    WebsiteContainer.style.setProperty("--chat-width", `${clamped}px`);
    localStorage.setItem("darkstudio-chat-width", String(clamped));
    layout();
  };

  const beginResize = (event, type) => {
    if (event.button !== undefined && event.button !== 0) return;
    event.preventDefault();
    const startX = event.clientX;
    const chatIsHidden = WebsiteContainer.classList.contains("no-chat") ||
      WebsiteContainer.classList.contains("chat-resize-hidden");
    // Enquanto o chat está fechado, a largura começa visualmente em zero.
    // Ele só aparece quando o arrasto alcançar os 310 px mínimos.
    const startWidth = type === "chat" && chatIsHidden
      ? 0
      : current(type === "options" ? "--options-width" : "--chat-width");
    const direction = type === "options" ? 1 : -1;
    const move = nextEvent => {
      const delta = (nextEvent.clientX - startX) * direction;
      const nextWidth = startWidth + delta;
      if (type === "options") {
        setOptionsWidth(nextWidth);
      } else if (!chatIsHidden && delta >= 50) {
        // Fecha o chat quando o usuário o arrasta pelo menos 50 px para dentro.
        setChatWidth(295);
      } else {
        setChatWidth(nextWidth);
      }
    };
    const stop = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop, { once: true });
    window.addEventListener("pointercancel", stop, { once: true });
  };

  optionsHandle.addEventListener("pointerdown", event => beginResize(event, "options"));
  chatHandle.addEventListener("pointerdown", event => beginResize(event, "chat"));

  const panelResizeObserver = new ResizeObserver(() => {
    syncWorkspaceSpaceState();
    updateHandles();
  });
  [WebsiteContainer, options, ...editorPanels, chat, rail]
    .filter(Boolean)
    .forEach(panel => panelResizeObserver.observe(panel));
  requestAnimationFrame(() => {
    syncWorkspaceSpaceState();
    updateHandles();
  });

  window.addEventListener("resize", () => {
    setOptionsWidth(current("--options-width"));

    // Redimensionar a janela nunca deve abrir o NightCoder.
    // Atualiza a largura somente se o chat já estiver aberto.
    if (WebsiteContainer.classList.contains("with-chat")) {
      setChatWidth(current("--chat-width"));
    }
    updateHandles();
  });
}
