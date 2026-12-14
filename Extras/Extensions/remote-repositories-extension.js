// Bundled extension card for the remote GitHub workspace.
import {
  createExtensionIcon,
  createLearnMoreLink,
  createOptionsDetails,
  createVerifiedBadge,
} from "./extension-ui.js";

const EXTENSION_ID = "darkstudio.remote-repositories";
const ENABLED_KEY = "darkstudio.bundled-extension.remote-repositories.enabled";
const OWNER = "Tal do Lhuyz";
const OWNER_EMAIL = "luiz.olivrz@proton.me";
const ICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23a855f7' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M9 15l6-6'/%3E%3Cpath d='M11 6.5l1.2-1.2a3.5 3.5 0 0 1 4.9 4.9L15.9 11.4'/%3E%3Cpath d='M13 17.5l-1.2 1.2a3.5 3.5 0 0 1-4.9-4.9L8.1 12.6'/%3E%3C/svg%3E";

const t = (key) => window.darkStudioTranslate?.(key) || key;

export function isRemoteRepositoriesEnabled() {
  try {
    return localStorage.getItem(ENABLED_KEY) !== "0";
  } catch {
    return true;
  }
}

export function setRemoteRepositoriesEnabled(enabled) {
  const next = Boolean(enabled);
  try {
    localStorage.setItem(ENABLED_KEY, next ? "1" : "0");
  } catch { /* Storage can be unavailable; the UI still updates for this session. */ }

  const api = window.darkStudioRemoteRepositoriesExtension;
  if (api?.setEnabled) {
    void api.setEnabled(next);
    return next;
  }

  const launcher = document.getElementById("remote-repositories-launcher");
  const view = document.getElementById("remote-repositories");
  if (launcher) launcher.hidden = !next;
  if (view && !next) {
    view.hidden = true;
    window.darkStudioSetActiveView?.("files");
  }
  window.dispatchEvent(new CustomEvent("darkstudio:remote-repositories-change", {
    detail: { enabled: next },
  }));
  return next;
}

export function registerRemoteRepositoriesExtension({ list } = {}) {
  if (!list) return null;

  const card = document.createElement("article");
  card.className = "ds-extension-card ds-bundled-extension";
  card.dataset.extensionId = EXTENSION_ID;

  const info = document.createElement("div");
  info.className = "ds-extension-info";

  const titleRow = document.createElement("div");
  titleRow.className = "ds-extension-title-row";
  titleRow.append(
    createExtensionIcon(ICON, ""),
    Object.assign(document.createElement("h2"), { textContent: "Repositórios remotos" }),
  );

  const description = document.createElement("p");
  description.textContent = "Acesse, edite e envie alterações aos repositórios GitHub aos quais sua conta tem acesso. O painel e o atalho ficam disponíveis apenas enquanto esta extensão estiver ativa.";

  const author = document.createElement("p");
  author.className = "ds-extension-author";
  author.append(createVerifiedBadge(t("extensionVerified")));
  const authorLink = document.createElement("a");
  authorLink.textContent = OWNER;
  authorLink.href = `mailto:${OWNER_EMAIL}`;
  author.append(authorLink, document.createTextNode(` · ${OWNER_EMAIL}`));

  const status = document.createElement("p");
  status.className = "ds-extension-status";

  const { details, body } = createOptionsDetails(t("extensionOptions"));
  const controls = document.createElement("div");
  controls.className = "ds-extension-controls";
  const toggle = document.createElement("md-switch");
  toggle.setAttribute("aria-label", "Ativar Repositórios remotos");
  const optionsHint = document.createElement("span");
  optionsHint.className = "ds-extension-options-hint";
  optionsHint.textContent = "Ativar/desativar a extensão";
  controls.append(toggle, optionsHint);
  body.append(controls, createLearnMoreLink("Extras/Extensions/Community/API.md", t("extensionLearnMore")));

  info.append(titleRow, description, author, status, details);
  card.append(info);

  const render = () => {
    const enabled = isRemoteRepositoriesEnabled();
    toggle.selected = enabled;
    toggle.setAttribute("aria-label", `${t(enabled ? "extensionDisable" : "extensionEnable")} Repositórios remotos`);
    status.textContent = enabled ? t("extensionStatusEnabled") : t("extensionStatusDisabled");
    status.dataset.state = enabled ? "enabled" : "disabled";
    card.classList.toggle("is-extension-disabled", !enabled);
  };

  toggle.addEventListener("change", () => setRemoteRepositoriesEnabled(toggle.selected));
  window.addEventListener("darkstudio:remote-repositories-change", render);
  window.addEventListener("darkstudio:languagechange", render);
  render();
  list.appendChild(card);
  return card;
}
