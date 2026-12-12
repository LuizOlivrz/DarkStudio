(() => {
  "use strict";

  const queue = [];
  let active = null;
  let panel = null;
  let messageElement = null;
  let actionsElement = null;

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
      '<div class="ds-notification-copy">',
      '<strong class="ds-notification-title">AVISO</strong>',
      '<p class="ds-notification-message"></p>',
      '</div>',
      '<div class="ds-notification-actions"></div>'
    ].join("");

    messageElement = panel.querySelector(".ds-notification-message");
    actionsElement = panel.querySelector(".ds-notification-actions");
    mainContent.insertAdjacentElement("afterend", panel);
    return panel;
  }

  function finish(value) {
    if (!active) return;
    const completed = active;
    active = null;
    panel.hidden = true;
    panel.removeAttribute("role");
    panel.removeAttribute("aria-modal");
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
    const workspace = document.getElementById("Website-Container");
    workspace?.classList.add("ds-notifications-open");

    panel.dataset.kind = active.kind;
    panel.setAttribute("role", isConfirm ? "alertdialog" : "status");
    if (isConfirm) panel.setAttribute("aria-modal", "false");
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

    if (isConfirm) {
      addAction(translate("notificationCancel", "Cancelar"), false, "is-secondary");
      const confirmButton = addAction(translate("notificationConfirm", "Confirmar"), true, "is-primary");
      confirmButton.focus({ preventScroll: true });
    } else {
      const dismissButton = addAction(translate("notificationDismiss", "Entendi"), true, "is-primary");
      dismissButton.focus({ preventScroll: true });
    }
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

  window.alert = notify;
  window.darkStudioNotify = Object.freeze({ alert: notify, confirm });
})();
