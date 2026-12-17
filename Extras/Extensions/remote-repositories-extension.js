// Bundled extension card for the remote GitHub workspace.
import {
  createExtensionIcon,
  createVerifiedBadge,
} from "./extension-ui.js";

const EXTENSION_ID = "darkstudio.remote-repositories";
const ENABLED_KEY = "darkstudio.bundled-extension.remote-repositories.enabled";
const OWNER = "Tal do Lhuyz";
const OWNER_EMAIL = "luiz.olivrz@proton.me";
const ICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23a855f7' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M9 15l6-6'/%3E%3Cpath d='M11 6.5l1.2-1.2a3.5 3.5 0 0 1 4.9 4.9L15.9 11.4'/%3E%3Cpath d='M13 17.5l-1.2 1.2a3.5 3.5 0 0 1-4.9-4.9L8.1 12.6'/%3E%3C/svg%3E";

const t = (key) => window.darkStudioTranslate?.(key) || key;

function isRemoteRepositoriesConfigured() {
  try { return localStorage.getItem(ENABLED_KEY) !== "0"; }
  catch { return true; }
}
export function isRemoteRepositoriesEnabled() {
  try {
    return isRemoteRepositoriesConfigured() && localStorage.getItem("darkstudio.extensions.panic.v1") !== "1";
  } catch {
    return isRemoteRepositoriesConfigured();
  }
}

export async function setRemoteRepositoriesEnabled(enabled) {
  const next = Boolean(enabled);
  if (next && localStorage.getItem("darkstudio.extensions.panic.v1") === "1") return false;

  if (!next) {
    const api = window.darkStudioRemoteRepositoriesExtension;
    if (api?.setEnabled && !(await api.setEnabled(false))) return false;
    try {
      localStorage.setItem(ENABLED_KEY, "0");
    } catch {
      try { await api?.setEnabled?.(true); } catch {}
      return false;
    }
  } else {
    try { localStorage.setItem(ENABLED_KEY, "1"); }
    catch { return false; }
    try {
      const loaded = await window.darkStudioLoadRemoteRepositories?.();
      if (loaded === false) throw new Error("A extensão não pôde ser carregada.");
      const api = window.darkStudioRemoteRepositoriesExtension;
      if (api?.setEnabled && !(await api.setEnabled(true))) throw new Error("A extensão não pôde ser ativada.");
    } catch (error) {
      try { localStorage.setItem(ENABLED_KEY, "0"); } catch {}
      console.error("DarkStudio: falha ao ativar Repositórios remotos.", error);
      return false;
    }
  }

  const launcher = document.getElementById("remote-repositories-launcher");
  if (launcher) launcher.hidden = !next;
  if (!next && launcher?.getAttribute("aria-pressed") === "true") {
    window.darkStudioSetActiveView?.("files");
  }
  const detail = { id: EXTENSION_ID, enabled: next, integrated: true };
  window.dispatchEvent(new CustomEvent("darkstudio:remote-repositories-change", { detail }));
  window.dispatchEvent(new CustomEvent("darkstudio:extensions-changed", { detail }));
  return true;
}

export function registerRemoteRepositoriesExtension({ list, optionsList } = {}) {
  if (!list || !optionsList) return null;
  const card=document.createElement("article"); card.className="ds-extension-card ds-bundled-extension ds-extension-catalog-card"; card.dataset.extensionId=EXTENSION_ID;
  const info=document.createElement("div"); info.className="ds-extension-info";
  const titleRow=document.createElement("div"); titleRow.className="ds-extension-title-row";
  titleRow.append(createExtensionIcon(ICON,""),Object.assign(document.createElement("h2"),{textContent:t("remoteRepositoriesName")}));
  const description=document.createElement("p"); description.className="ds-extension-description"; description.textContent=t("remoteRepositoriesDescription");
  const detailed=document.createElement("p"); detailed.className="ds-extension-detailed-description"; detailed.textContent=t("remoteRepositoriesDetailedDescription");
  const author=document.createElement("p"); author.className="ds-extension-author"; author.append(createVerifiedBadge(t("extensionVerified")));
  const authorLink=document.createElement("a"); authorLink.textContent=OWNER; authorLink.href=`mailto:${OWNER_EMAIL}`; author.append(authorLink,document.createTextNode(` · ${OWNER_EMAIL}`));
  const gallery=document.createElement("div"); gallery.className="ds-extension-gallery"; gallery.setAttribute("aria-label",t("extensionsScreenshots"));
  const noShots=document.createElement("p"); noShots.className="ds-extension-gallery-empty"; noShots.textContent=t("extensionsNoScreenshots"); gallery.appendChild(noShots);
  info.append(titleRow,description,detailed,author,gallery); card.appendChild(info); list.appendChild(card);

  const optionsCard=document.createElement("article"); optionsCard.className="ds-extension-card ds-extension-control-card ds-bundled-extension"; optionsCard.dataset.extensionId=EXTENSION_ID;
  const optionsInfo=document.createElement("div"); optionsInfo.className="ds-extension-info";
  const optionsTitle=document.createElement("h3"),status=document.createElement("p"); status.className="ds-extension-status";
  const controls=document.createElement("div"); controls.className="ds-extension-controls";
  const toggle=document.createElement("md-switch"); toggle.dataset.extensionId=EXTENSION_ID;
  toggle.setAttribute("aria-label",t("remoteRepositoriesToggle"));
  const hint=document.createElement("span"); hint.className="ds-extension-options-hint"; hint.textContent=t("extensionOptionsHint");
  controls.append(toggle); optionsInfo.append(optionsTitle,status,hint); optionsCard.append(optionsInfo,controls); optionsList.appendChild(optionsCard);
  const render=()=>{
    const enabled=isRemoteRepositoriesEnabled(),panic=localStorage.getItem("darkstudio.extensions.panic.v1")==="1";
    optionsTitle.textContent=t("remoteRepositoriesName"); toggle.selected=enabled; toggle.disabled=panic; toggle.setAttribute("aria-label",t("remoteRepositoriesToggle"));
    status.textContent=panic?t("extensionStatusPaused"):enabled?t("extensionStatusEnabled"):t("extensionStatusDisabled");
    status.dataset.state=panic?"paused":enabled?"enabled":"disabled"; optionsCard.classList.toggle("is-extension-disabled",!enabled);
  };
  toggle.addEventListener("change",async()=>{if(!await setRemoteRepositoriesEnabled(toggle.selected))render();});
  window.addEventListener("darkstudio:remote-repositories-change",render);
  window.addEventListener("darkstudio:extension-panic",async(event)=>{
    const api=window.darkStudioRemoteRepositoriesExtension;
    if(event.detail?.active)await api?.setEnabled?.(false,{force:true});
    else if(isRemoteRepositoriesConfigured()){try{await window.darkStudioLoadRemoteRepositories?.();}catch{} await window.darkStudioRemoteRepositoriesExtension?.setEnabled?.(true);}
    render();
  });
  window.addEventListener("darkstudio:languagechange",()=>{
    titleRow.querySelector("h2").textContent=t("remoteRepositoriesName"); description.textContent=t("remoteRepositoriesDescription");
    detailed.textContent=t("remoteRepositoriesDetailedDescription"); gallery.setAttribute("aria-label",t("extensionsScreenshots"));
    noShots.textContent=t("extensionsNoScreenshots"); hint.textContent=t("extensionOptionsHint"); render();
  });
  render(); return card;
}
