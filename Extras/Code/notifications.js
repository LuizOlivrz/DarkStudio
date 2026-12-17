(() => {
  "use strict";

  const queue = [];
  let active = null;
  let panel = null;
  let messageElement = null;
  let actionsElement = null;

  // O painel deve ocupar sempre a mesma coluna do conteúdo principal. Em
  // layouts compactos o main-content muda de coluna, então copiamos a posição
  // calculada em vez de fixar uma coluna no CSS.
  function syncPanelPlacement() {
    const mainContent = document.getElementById("main-content");
    if (!panel || !mainContent) return;
    const column = getComputedStyle(mainContent).gridColumn;
    if (column) panel.style.gridColumn = column;
  }

  // No mobile o main-content é posicionado de forma absoluta, então o painel
  // reserva espaço via CSS var medida aqui (o grid não empurra o editor).
  // No desktop o rodapé (idioma/configurações) é absoluto: medimos sua altura
  // para o painel não ficar por baixo dele.
  function syncPanelHeight() {
    const workspace = document.getElementById("Website-Container");
    if (!workspace) return;
    if (!panel || panel.hidden) {
      workspace.style.removeProperty("--ds-notification-height");
      return;
    }
    workspace.style.setProperty(
      "--ds-notification-height",
      Math.ceil(panel.getBoundingClientRect().height) + "px"
    );
    const footer = document.getElementById("workspace-footer");
    const footerHeight = footer
      ? Math.ceil(footer.getBoundingClientRect().height)
      : 0;
    panel.style.setProperty(
      "--ds-notification-footer-space",
      footerHeight + "px"
    );
  }

  const translate = (key, fallback) => {
    const value = window.darkStudioTranslate?.(key);
    return !value || value === key ? fallback : value;
  };

  function ensurePanel() {
    if (panel?.isConnected) return panel;

    const workspace = document.getElementById("Website-Container");
    const mainContent = document.getElementById("main-content");
    if (!workspace || !mainContent) return null;

    panel = document.createElement("section");
    panel.id = "ds-notifications";
    panel.className = "ds-notifications";
    panel.hidden = true;
    panel.setAttribute("aria-live", "polite");
    panel.setAttribute("aria-atomic", "true");
    panel.innerHTML = [
      '<div class="ds-notification-header">',
      '<span class="ds-notification-title"></span>',
      '</div>',
      '<div class="ds-notification-body">',
      '<p class="ds-notification-message"></p>',
      '<div class="ds-notification-actions"></div>',
      '</div>'
    ].join("");
    panel.querySelector(".ds-notification-title").textContent =
      translate("notificationTitle", "Aviso");

    messageElement = panel.querySelector(".ds-notification-message");
    actionsElement = panel.querySelector(".ds-notification-actions");
    mainContent.insertAdjacentElement("afterend", panel);
    panel.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || !active) return;
      event.preventDefault();
      finish(active.kind === "confirm" ? false : active.kind === "choice" ? null : true);
    });
    if (window.ResizeObserver) {
      const observer = new ResizeObserver(() => {
        syncPanelPlacement();
        syncPanelHeight();
      });
      observer.observe(panel);
      observer.observe(mainContent);
    }
    window.addEventListener("resize", () => {
      syncPanelPlacement();
      syncPanelHeight();
    });
    return panel;
  }

  function finish(value) {
    if (!active) return;
    const completed = active;
    active = null;
    panel.hidden = true;
    panel.removeAttribute("role");
    panel.removeAttribute("aria-modal");
    syncPanelHeight();
    if (completed.resolve) completed.resolve(value);
    if (!queue.length) {
      document.getElementById("Website-Container")?.classList.remove("ds-notifications-open");
    }
    window.requestAnimationFrame(renderNext);
  }

  function renderNext() {
    if (active || !queue.length) return;
    if (!ensurePanel()) {
      window.setTimeout(renderNext, 50);
      return;
    }

    active = queue.shift();
    const isConfirm = active.kind === "confirm";
    const isChoice = active.kind === "choice";
    const workspace = document.getElementById("Website-Container");
    workspace?.classList.add("ds-notifications-open");

    const titleElement = panel.querySelector(".ds-notification-title");
    if (titleElement) {
      titleElement.textContent = translate("notificationTitle", "Aviso");
    }
    syncPanelPlacement();
    panel.hidden = false;
    panel.dataset.kind = active.kind;
    panel.setAttribute("role", isConfirm || isChoice ? "alertdialog" : "status");
    if (isConfirm || isChoice) panel.setAttribute("aria-modal", "false");
    messageElement.textContent = active.message;
    actionsElement.replaceChildren();

    const addAction = (label, value, className) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "ds-notification-button" + (className ? " " + className : "");
      button.textContent = label;
      button.addEventListener("click", () => finish(value), { once: true });
      actionsElement.appendChild(button);
      return button;
    };

    if (isChoice) {
      active.choices.forEach((choice, index) => {
        const button = addAction(choice.label, choice.value, choice.className || (index === 0 ? "is-primary" : "is-secondary"));
        if (choice.value === active.defaultValue) button.focus({ preventScroll: true });
      });
    } else if (isConfirm) {
      addAction(translate("notificationCancel", "Cancelar"), false, "is-secondary");
      const confirmButton = addAction(translate("notificationConfirm", "Confirmar"), true, "is-primary");
      confirmButton.focus({ preventScroll: true });
    } else {
      const dismissButton = addAction(translate("notificationDismiss", "Entendi"), true, "is-primary");
      dismissButton.focus({ preventScroll: true });
    }

    syncPanelHeight();
  }

  function notify(message) {
    queue.push({ kind: "alert", message: String(message ?? "") });
    renderNext();
  }

  function confirm(message) {
    return new Promise((resolve) => {
      queue.push({ kind: "confirm", message: String(message ?? ""), resolve });
      renderNext();
    });
  }

  function choose(message, choices, defaultValue = null) {
    return new Promise((resolve) => {
      queue.push({ kind: "choice", message: String(message ?? ""), choices: Array.isArray(choices) ? choices : [], defaultValue, resolve });
      renderNext();
    });
  }
  window.alert = notify;
  window.darkStudioNotify = Object.freeze({ alert: notify, confirm, choose });
})();
