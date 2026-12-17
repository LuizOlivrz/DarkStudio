// DarkStudio — Panel Resizers
// Redimensionamento pelas barras entre os painéis.

export function setupPanelResizers(
  WebsiteContainer,
  onChatOpen = () => {},
  onChatClose = () => {},
) {
  const storedNumber = (key, fallback, minimum, maximum) => {
    const value = Number(localStorage.getItem(key));
    return Number.isFinite(value) && value >= minimum && value <= maximum ? value : fallback;
  };
  const compactQuery = window.matchMedia("(max-width: 700px)");
  const compact = () => compactQuery.matches;
  const optionMin = () => compact() ? 116 : 148;
  const optionDefault = () => compact() ? 126 : 160;
  const chatDefault = () => compact() ? 310 : 350;
  const rail = document.getElementById("workspace-launcher-rail");
  const railWidth = () => rail?.getBoundingClientRect().width || 44;
  const containerInnerWidth = () => {
    const style = getComputedStyle(WebsiteContainer);
    const padding = (Number.parseFloat(style.paddingLeft) || 0) +
      (Number.parseFloat(style.paddingRight) || 0);
    return Math.max(0, WebsiteContainer.clientWidth - padding);
  };
  const columnGap = () => {
    const style = getComputedStyle(WebsiteContainer);
    const value = Number.parseFloat(style.columnGap || style.gap);
    return Number.isFinite(value) ? value : 12;
  };
  const current = (variable) => {
    const value = Number.parseFloat(getComputedStyle(WebsiteContainer).getPropertyValue(variable));
    return Number.isFinite(value) ? value : 0;
  };
  const chatMax = () => {
    const optionsVisible = options && !options.hidden && getComputedStyle(options).display !== "none";
    const optionsWidth = optionsVisible ? options.getBoundingClientRect().width : 0;
    return Math.max(310, containerInnerWidth() - optionsWidth - railWidth() - columnGap() * (optionsVisible ? 2 : 1));
  };
  const optionsMax = () => {
    const chatVisible = WebsiteContainer.classList.contains("with-chat") && getComputedStyle(chat).display !== "none";
    const chatWidth = chatVisible ? chat.getBoundingClientRect().width : 0;
    return Math.max(optionMin(), containerInnerWidth() - chatWidth - railWidth() - columnGap() * (chatVisible ? 2 : 1));
  };

  WebsiteContainer.style.setProperty("--options-width", `${storedNumber("darkstudio-options-width", optionDefault(), optionMin(), 360)}px`);
  WebsiteContainer.style.setProperty("--chat-width", `${storedNumber("darkstudio-chat-width", chatDefault(), 310, Number.MAX_SAFE_INTEGER)}px`);

  const editor = document.getElementById("main-content");
  const options = document.getElementById("options");
  const chat = document.getElementById("chat");
  if (!editor || !options || !chat) return;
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

  const chatInitiallyVisible = WebsiteContainer.classList.contains("with-chat");
  let lastResizedPanel = chatInitiallyVisible ? "chat" : "options";
  try {
    const storedPriority = localStorage.getItem("darkstudio-last-resized-panel");
    if (storedPriority === "options" || (storedPriority === "chat" && chatInitiallyVisible)) {
      lastResizedPanel = storedPriority;
    }
  } catch {}
  let workspaceSpaceState = "";
  let layoutFrame = 0;
  let measurementFrame = 0;

  const syncWorkspaceSpaceState = () => {
    const optionsRect = options.getBoundingClientRect();
    const chatRect = chat.getBoundingClientRect();
    const optionsVisible = !options.hidden && getComputedStyle(options).display !== "none" && optionsRect.width > 0;
    const chatVisible = WebsiteContainer.classList.contains("with-chat") && getComputedStyle(chat).display !== "none" && chatRect.width > 0;
    const optionsWidth = optionsVisible ? optionsRect.width : 0;
    const chatWidth = chatVisible ? chatRect.width : 0;
    const gapCount = 1 + Number(optionsVisible) + Number(chatVisible);
    const availableEditorWidth = Math.max(0,
      containerInnerWidth() - railWidth() - optionsWidth - chatWidth - columnGap() * gapCount
    );
    const minEditorWidth = compact() ? 280 : 360;
    const constrained = availableEditorWidth < minEditorWidth;
    const priority = lastResizedPanel === "options" ? "options" : "chat";
    const mode = constrained ? priority : "balanced";
    const next = {
      mode,
      priority,
      constrained,
      collapseEditor: constrained,
      editorCollapsed: constrained,
      canRestoreEditor: constrained,
      preferredPanel: constrained ? priority : "balanced",
      availableEditorWidth: Math.round(availableEditorWidth),
      minEditorWidth,
      containerWidth: WebsiteContainer.clientWidth,
      innerContainerWidth: Math.round(containerInnerWidth()),
      maxOptionsWidth: Math.round(optionsMax()),
      maxChatWidth: Math.round(chatMax()),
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
    WebsiteContainer.style.setProperty("--ds-options-available-max-width", `${next.maxOptionsWidth}px`);
    WebsiteContainer.style.setProperty("--ds-chat-available-max-width", `${next.maxChatWidth}px`);
    window.darkStudioWorkspaceSpaceState = next;
    if (JSON.stringify(next) !== workspaceSpaceState) {
      workspaceSpaceState = JSON.stringify(next);
      window.dispatchEvent(new CustomEvent("darkstudio:workspace-space-change", { detail: next }));
    }
  };

  window.darkStudioGetWorkspaceSpaceState = () => ({ ...(window.darkStudioWorkspaceSpaceState || {}) });
  window.darkStudioPanelLayout = Object.freeze({
    getState: window.darkStudioGetWorkspaceSpaceState,
    setPriority: (priority) => {
      if (priority !== "options" && priority !== "chat") return false;
      lastResizedPanel = priority;
      try { localStorage.setItem("darkstudio-last-resized-panel", priority); } catch {}
      layout();
      return true;
    },
    resizeOptions: (width) => setOptionsWidth(width),
    resizeChat: (width) => setChatWidth(width),
    refresh: () => layout(),
  });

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
      editorRect ? optionsRect.right + optionsGap / 2 : optionsRect.right,
      optionsRect,
      optionsIsVisible && (!editorRect || optionsGap > 0),
      containerRect
    );

    const chatIsVisible = WebsiteContainer.classList.contains("with-chat") &&
      getComputedStyle(chat).display !== "none";
    const chatRect = chat.getBoundingClientRect();
    const chatGap = chatIsVisible && editorRect ? chatRect.left - editorRect.right : 0;
    const paddingRight = Number.parseFloat(getComputedStyle(WebsiteContainer).paddingRight || "0");
    const chatHandleCenter = chatIsVisible
      ? editorRect ? editorRect.right + chatGap / 2 : chatRect.left
      : containerRect.left + WebsiteContainer.clientLeft + WebsiteContainer.clientWidth - paddingRight / 2;
    positionHandle(
      chatHandle,
      chatHandleCenter,
      chatIsVisible ? chatRect : editorRect,
      chatIsVisible || Boolean(editorRect),
      containerRect
    );
  };

  const layout = () => {
    if (layoutFrame) return;
    layoutFrame = requestAnimationFrame(() => {
      layoutFrame = 0;
      window.editor?.layout?.();
      syncWorkspaceSpaceState();
      updateHandles();
    });
  };

  const scheduleMeasurements = () => {
    if (measurementFrame) return;
    measurementFrame = requestAnimationFrame(() => {
      measurementFrame = 0;
      syncWorkspaceSpaceState();
      updateHandles();
    });
  };

  const setOptionsWidth = (value, { persist = true, markPriority = true } = {}) => {
    if (markPriority) {
      lastResizedPanel = "options";
      if (persist) {
        try { localStorage.setItem("darkstudio-last-resized-panel", "options"); } catch {}
      }
    }
    const clamped = Math.max(optionMin(), Math.min(optionsMax(), value));
    WebsiteContainer.style.setProperty("--options-width", `${clamped}px`);
    if (persist) {
      try { localStorage.setItem("darkstudio-options-width", String(clamped)); } catch {}
    }
    layout();
    return clamped;
  };

  const setChatWidth = (value, { persist = true, markPriority = true } = {}) => {
    const closed = WebsiteContainer.classList.contains("no-chat");
    const collapsed = WebsiteContainer.classList.contains("chat-resize-hidden");

    if (!closed && !collapsed && value <= 295) {
      if (markPriority) {
        lastResizedPanel = "chat";
        if (persist) {
          try { localStorage.setItem("darkstudio-last-resized-panel", "chat"); } catch {}
        }
      }
      WebsiteContainer.classList.remove("with-chat", "chat-resize-hidden");
      WebsiteContainer.classList.add("no-chat");
      chat.classList.remove("is-open", "inline-mode");
      chat.style.display = "none";
      chat.style.pointerEvents = "none";
      chat.setAttribute("aria-hidden", "true");
      onChatClose();
      layout();
      return 0;
    }

    // Arrastar a borda do editor para dentro deve realmente abrir o chat,
    // não apenas alterar a largura de um painel que continua em display:none.
    if ((closed || collapsed) && value < 310) return current("--chat-width");
    if (closed || collapsed) {
      chat.classList.add("is-open");
      chat.style.display = "flex";
      chat.style.pointerEvents = "auto";
      chat.setAttribute("aria-hidden", "false");
      WebsiteContainer.classList.remove("no-chat", "chat-resize-hidden");
      WebsiteContainer.classList.add("with-chat");
      onChatOpen();
    }

    if (markPriority) {
      lastResizedPanel = "chat";
      if (persist) {
        try { localStorage.setItem("darkstudio-last-resized-panel", "chat"); } catch {}
      }
    }
    const clamped = Math.max(310, Math.min(chatMax(), value));
    WebsiteContainer.style.setProperty("--chat-width", `${clamped}px`);
    if (persist) {
      try { localStorage.setItem("darkstudio-chat-width", String(clamped)); } catch {}
    }
    layout();
    return clamped;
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
        setOptionsWidth(nextWidth, { persist: false });
      } else if (!chatIsHidden) {
        if (delta <= -50) {
          // Fecha o chat quando a borda é arrastada para a direita pelo menos 50 px.
          setChatWidth(295, { persist: false });
        } else {
          setChatWidth(Math.max(310, nextWidth), { persist: false });
        }
      } else {
        setChatWidth(nextWidth, { persist: false });
      }
    };
    const stop = () => {
      try { localStorage.setItem("darkstudio-last-resized-panel", type); } catch {}
      if (type === "options") {
        try { localStorage.setItem("darkstudio-options-width", String(current("--options-width"))); } catch {}
      } else if (!WebsiteContainer.classList.contains("no-chat")) {
        try { localStorage.setItem("darkstudio-chat-width", String(current("--chat-width"))); } catch {}
      }
      layout();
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

  const panelResizeObserver = new ResizeObserver(scheduleMeasurements);
  [WebsiteContainer, options, ...editorPanels, chat, rail]
    .filter(Boolean)
    .forEach(panel => panelResizeObserver.observe(panel));
  requestAnimationFrame(() => {
    syncWorkspaceSpaceState();
    updateHandles();
  });

  const clampPanelWidths = () => {
    const optionsVisible = options && !options.hidden && getComputedStyle(options).display !== "none";
    if (optionsVisible) {
      const minOptions = optionMin();
      const nextOptions = Math.max(minOptions, Math.min(current("--options-width"), optionsMax()));
      WebsiteContainer.style.setProperty("--options-width", `${nextOptions}px`);
    }

    const chatVisible = WebsiteContainer.classList.contains("with-chat") && getComputedStyle(chat).display !== "none";
    if (chatVisible) {
      const nextChat = Math.max(310, Math.min(current("--chat-width"), chatMax()));
      WebsiteContainer.style.setProperty("--chat-width", `${nextChat}px`);
    }
    layout();
  };

  window.addEventListener("resize", clampPanelWidths, { passive: true });
  compactQuery.addEventListener?.("change", clampPanelWidths);
  layout();
}
