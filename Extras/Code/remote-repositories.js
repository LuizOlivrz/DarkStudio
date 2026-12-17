import { isRemoteRepositoriesEnabled } from "../Extensions/remote-repositories-extension.js";

const API = "/.netlify/functions/github-api";
const AUTH = "/.netlify/functions/github-auth";
const root = document.getElementById("remote-repositories");

if (root) {
  const state = {
    repos: [],
    repo: null,
    branch: "",
    path: "",
    original: "",
    dirty: false,
    busy: false,
    authenticated: false,
    active: false,
    loadingEditor: false,
    desktopTreeHidden: null,
    graphButtonHidden: null,
  };

  const $ = (selector) => root.querySelector(selector);
  const status = $("#remote-status");
  const repoSelect = $("#remote-repo");
  const branchSelect = $("#remote-branch");
  const tree = document.getElementById("remote-tree");
  const pathLabel = $("#remote-file-path");
  const commitMessage = $("#remote-commit-message");
  const commitButton = $("#remote-commit");
  const connectButton = $("#remote-connect");
  const logoutButton = $("#remote-logout");
  const pullButton = $("#remote-pull");
  const refreshButton = $("#remote-refresh");
  const useWorkspaceButton = $("#remote-use-workspace");
  const returnLocalButton = $("#remote-return-local");
  const diffView = $("#remote-diff");

  function message(text, kind = "") {
    status.textContent = text;
    status.dataset.state = kind;
  }

  async function api(url, options) {
    if (!isRemoteRepositoriesEnabled()) throw new Error("A extensão Repositórios remotos está desativada.");
    const response = await fetch(url, {
      credentials: "same-origin",
      cache: "no-store",
      ...options,
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "Request failed (" + response.status + ").");
    return data;
  }

  function query(params) {
    return API + "?" + new URLSearchParams(params);
  }

  function editorValue() {
    return typeof window.editor?.getValue === "function" ? window.editor.getValue() : "";
  }

  async function ensureEditor() {
    window.darkStudioShowWorkspaceEditor?.();
    if (window.editor) return window.editor;
    const editor = await window.darkStudioRequestEditor?.();
    if (editor) return editor;
    return new Promise((resolve) => {
      window.addEventListener("darkstudio:editor-ready", () => resolve(window.editor || null), { once: true });
      window.dispatchEvent(new Event("darkstudio:editor-requested"));
    });
  }

  function currentRemoteNode() {
    const node = window.darkStudioWorkspaceCurrentFile;
    return node && node.isRemote ? node : null;
  }

  function syncRemoteNodeState(node) {
    if (!node) return;
    state.original = typeof node.remoteOriginal === "string" ? node.remoteOriginal : "";
    state.dirty = state.active && editorValue() !== state.original;
    state.path = node.remotePath.includes("/")
      ? node.remotePath.slice(0, node.remotePath.lastIndexOf("/"))
      : "";
  }

  // Chamado pelo Workspace quando um nó remoto ainda precisa do conteúdo do
  // GitHub. Depois disso o arquivo é aberto normalmente, como qualquer outro.
  window.darkStudioLoadRemoteNode = async (node) => {
    if (!isRemoteRepositoriesEnabled() || !node?.isRemote) return false;
    const repo = node.remoteRepo || state.repo;
    const branch = node.remoteBranch || state.branch;
    if (!repo || !branch) return false;
    try {
      const data = await api(query({ action: "contents", repo, path: node.remotePath, ref: branch }));
      if (data.kind !== "file" || typeof data.file?.content !== "string") {
        throw new Error("O GitHub não retornou um arquivo de texto compatível.");
      }
      node.content = data.file.content;
      node.remoteOriginal = data.file.content;
      node.remoteSha = data.file.sha || "";
      node.remoteLoaded = true;
      return true;
    } catch (error) {
      message(error.message, "error");
      return false;
    }
  };

  // Sincroniza a trilha de alterações ao abrir/trocar de aba remota.
  window.darkStudioOnRemoteNodeOpened = (node) => {
    syncRemoteNodeState(node);
    updateDiff();
    syncControls();
    if (node) message("Arquivo remoto aberto: " + node.remotePath, "success");
  };

  async function discardPendingChanges() {
    if (!state.dirty) return true;
    if (!await window.darkStudioNotify.confirm("Descartar as alterações remotas não enviadas?")) return false;
    const node = currentRemoteNode();
    if (node) {
      node.content = node.remoteOriginal ?? "";
      node.remoteLoaded = true;
      if (window.editor?.setValue) {
        state.loadingEditor = true;
        window.editor.setValue(node.content);
        state.loadingEditor = false;
      }
    }
    state.dirty = false;
    updateDiff();
    syncControls();
    return true;
  }

  function updateDiff() {
    const node = currentRemoteNode();
    if (!node || !state.active) {
      diffView.textContent = "Abra um arquivo remoto para comparar alterações.";
      return;
    }
    const original = node.remoteOriginal ?? "";
    const current = editorValue();
    if (current === original) {
      diffView.textContent = "Nenhuma alteração pendente.";
      return;
    }
    const oldLines = original.split("\n");
    const newLines = current.split("\n");
    let prefix = 0;
    while (prefix < oldLines.length && prefix < newLines.length && oldLines[prefix] === newLines[prefix]) prefix += 1;
    let oldEnd = oldLines.length - 1;
    let newEnd = newLines.length - 1;
    while (oldEnd >= prefix && newEnd >= prefix && oldLines[oldEnd] === newLines[newEnd]) {
      oldEnd -= 1;
      newEnd -= 1;
    }
    diffView.textContent = ["--- original", "+++ alterações", ...oldLines.slice(prefix, oldEnd + 1).map((line) => "- " + line), ...newLines.slice(prefix, newEnd + 1).map((line) => "+ " + line)].join("\n");
  }

  function syncControls() {
    const hasRepo = Boolean(state.repo);
    const node = currentRemoteNode();
    const hasFile = Boolean(node);
    repoSelect.disabled = !state.authenticated || state.busy || !state.repos.length;
    branchSelect.disabled = !state.authenticated || state.busy || !hasRepo || !branchSelect.options.length;
    refreshButton.disabled = state.busy || !hasRepo;
    pullButton.disabled = state.busy || !hasFile || !state.active;
    logoutButton.disabled = state.busy || !state.authenticated;
    connectButton.disabled = state.busy;
    commitButton.disabled = state.busy || !state.dirty || !hasFile || !hasRepo || !state.branch || !state.active;
    useWorkspaceButton.hidden = !hasRepo || state.active;
    useWorkspaceButton.disabled = state.busy;
    returnLocalButton.hidden = !state.active;
    returnLocalButton.disabled = state.busy;
    pathLabel.textContent = node
      ? node.remotePath + (state.dirty ? " · Alterado" : "")
      : "Nenhum arquivo remoto aberto";
  }

  function runBusy(label, task) {
    if (state.busy) return Promise.resolve();
    state.busy = true;
    syncControls();
    if (label) message(label);
    return Promise.resolve()
      .then(task)
      .finally(() => {
        state.busy = false;
        syncControls();
      });
  }

  function renderRepos() {
    repoSelect.replaceChildren(new Option("Selecione um repositório", ""));
    for (const repo of state.repos) {
      repoSelect.add(new Option(repo.full_name + (repo.private ? " · privado" : ""), repo.full_name));
    }
    syncControls();
  }

  function renderTree(entries) {
    tree.replaceChildren();
    const parent = state.path.includes("/")
      ? state.path.slice(0, state.path.lastIndexOf("/"))
      : "";
    if (state.path) {
      const up = document.createElement("button");
      up.type = "button";
      up.className = "remote-tree-item remote-tree-up";
      up.textContent = "← Voltar";
      up.addEventListener("click", () => {
        if (!state.busy) void loadDirectory(parent);
      });
      tree.append(up);
    }

    const sorted = [...entries].sort((a, b) =>
      a.type === b.type
        ? a.name.localeCompare(b.name, undefined, { sensitivity: "base", numeric: true })
        : a.type === "dir" ? -1 : 1
    );

    for (const entry of sorted) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "remote-tree-item";
      button.textContent = (entry.type === "dir" ? "▸ " : "· ") + entry.name;
      button.title = entry.path;
      button.dataset.path = entry.path;
      button.addEventListener("click", () => {
        if (state.busy) return;
        if (entry.type === "dir") {
          void loadDirectory(entry.path);
        } else if (state.active) {
          void loadFile(entry.path);
        } else {
          void activateRemoteWorkspace().then((activated) => {
            if (activated) return loadFile(entry.path);
          });
        }
      });
      tree.append(button);
    }
  }

  function showLocalExplorer() {
    const fileLauncher = document.getElementById("file-gutter-icon");
    if (fileLauncher?.getAttribute("aria-pressed") !== "true") {
      window.darkStudioSetActiveView?.("files");
    }
  }

  function showRemoteExplorer() {
    if (!state.active) return;
    showLocalExplorer();
  }

  function setActiveExplorer(active) {
    state.active = active;
    window.darkStudioRemoteWorkspaceActive = active;
    const desktopTree = document.getElementById("desktop-folder-tree");
    const graphButton = document.getElementById("explorer-graph-button");
    if (active) {
      if (state.desktopTreeHidden === null) state.desktopTreeHidden = desktopTree?.hidden ?? true;
      if (state.graphButtonHidden === null) state.graphButtonHidden = graphButton?.hidden ?? false;
      if (desktopTree) desktopTree.hidden = true;
      if (graphButton) graphButton.hidden = true;
      window.darkStudioBeginRemoteWorkspace?.(state.repo || "");
      window.dispatchEvent(new CustomEvent("darkstudio:remote-workspace-opened", {
        detail: { remoteRepository: state.repo, branch: state.branch },
      }));
      window.darkStudioRefreshWorkspaceExplorer?.();
      window.darkStudioShowWorkspaceEditor?.();
    } else {
      if (desktopTree && state.desktopTreeHidden !== null) desktopTree.hidden = state.desktopTreeHidden;
      if (graphButton && state.graphButtonHidden !== null) graphButton.hidden = state.graphButtonHidden;
      state.desktopTreeHidden = null;
      state.graphButtonHidden = null;
      window.darkStudioEndRemoteWorkspace?.();
    }
    syncControls();
  }

  async function activateRemoteWorkspace() {
    if (!state.repo || !state.branch) return false;
    if (state.active) return true;
    const translate = window.darkStudioTranslate;
    const key = "remoteWorkspaceConfirm";
    const promptText = translate?.(key);
    const fallback = "Substituir o Explorer atual pelo repositório " + state.repo + "?\n\nOs arquivos locais serão preservados. Você poderá voltar ao workspace local quando quiser.";
    const confirmed = await window.darkStudioNotify.confirm(promptText && promptText !== key
      ? promptText.replace("{repo}", state.repo)
      : fallback);
    if (!confirmed) {
      message("Workspace local mantido. Você pode ativar o repositório quando quiser.");
      showLocalExplorer();
      return false;
    }
    setActiveExplorer(true);
    try {
      localStorage.setItem("darkstudio-editor-session-mode", "workspace");
    } catch {}
    await ensureEditor();
    window.darkStudioShowWorkspaceEditor?.();
    const loaded = await loadTree();
    if (!loaded) {
      message("Não foi possível carregar o repositório. Use Fetch / Atualizar lista para tentar novamente.", "error");
      return false;
    }
    message("Workspace remoto ativo: " + state.repo + " (" + state.branch + ").", "success");
    return true;
  }

  async function loadTree() {
    if (!state.repo || !state.branch) return false;
    let success = false;
    await runBusy("Carregando a árvore do repositório…", async () => {
      try {
        const data = await api(query({ action: "tree", repo: state.repo, branch: state.branch }));
        const entries = Array.isArray(data.entries) ? data.entries : [];
        const count = window.darkStudioSetRemoteWorkspaceTree?.(entries, state.repo, state.branch) ?? 0;
        if (data.truncated) {
          message("Repositório muito grande: a lista foi carregada parcialmente (" + count + " arquivos).", "error");
        } else {
          message(count + " arquivos carregados no workspace.", "success");
        }
        success = true;
      } catch (error) {
        message(error.message, "error");
      }
    });
    return success;
  }

  async function returnToLocalWorkspace() {
    if (state.dirty && !await window.darkStudioNotify.confirm("Há alterações remotas não enviadas. Voltar ao workspace local e mantê-las pendentes?")) return;
    setActiveExplorer(false);
    showLocalExplorer();
    try {
      localStorage.setItem("darkstudio-editor-session-mode", "workspace");
    } catch {}
    window.darkStudioShowWorkspaceEditor?.();
    window.editor?.setValue("");
    window.dispatchEvent(new Event("darkstudio:remote-workspace-closed"));
    window.darkStudioRestoreActiveWorkspaceFile?.();
    message("Workspace local restaurado. As alterações remotas pendentes foram preservadas.", "success");
  }

  async function loadDirectory(path = "") {
    if (!state.repo) return;
    if (!await discardPendingChanges()) return;
    await runBusy("Carregando arquivos…", async () => {
      try {
        const data = await api(query({ action: "contents", repo: state.repo, path, ref: state.branch }));
        if (data.kind !== "directory") throw new Error("O caminho selecionado não é uma pasta.");
        state.path = path;
        renderTree(data.entries || []);
        message((data.entries || []).length + " itens carregados.", "success");
      } catch (error) {
        message(error.message, "error");
      }
    });
  }

  async function loadFile(path) {
    if (!state.repo || !state.branch) return;
    if (!state.active) {
      const activated = await activateRemoteWorkspace();
      if (!activated) return;
    }
    if (state.dirty && !await discardPendingChanges()) return;
    const node = window.darkStudioGetWorkspaceNode?.(
      "remote::" + state.repo + "::" + state.branch + "::" + path,
    );
    if (!node) {
      message("O arquivo não está na árvore carregada. Atualize o repositório.", "error");
      return;
    }
    node.remoteLoaded = false;
    node.remoteLoading = false;
    window.darkStudioOpenWorkspaceNode?.(node);
  }

  async function loadBranches() {
    let loaded = false;
    await runBusy("Carregando branches…", async () => {
      try {
        const data = await api(query({ action: "branches", repo: state.repo }));
        branchSelect.replaceChildren();
        for (const branch of data.branches || []) branchSelect.add(new Option(branch.name, branch.name));
        state.branch = state.repos.find((repo) => repo.full_name === state.repo)?.default_branch || data.branches?.[0]?.name || "";
        branchSelect.value = state.branch;
        loaded = Boolean(state.repo && state.branch);
      } catch (error) {
        message(error.message, "error");
      }
    });
    return loaded;
  }

  async function selectRepo(name, activate = true) {
    if (state.dirty && !await window.darkStudioNotify.confirm("Descartar as alterações remotas não enviadas?")) {
      repoSelect.value = state.repo || "";
      return;
    }
    if (state.active && name !== state.repo && !await window.darkStudioNotify.confirm("Trocar o repositório remoto ativo? O workspace local continuará preservado.")) {
      repoSelect.value = state.repo || "";
      return;
    }
    const wasActive = state.active;
    state.repo = name || null;
    state.branch = "";
    state.path = "";
    state.original = "";
    state.dirty = false;
    tree.replaceChildren();
    branchSelect.replaceChildren();
    if (state.active) {
      window.editor?.setValue("");
      message("Carregando o novo repositório…");
    }
    syncControls();
    if (!name) {
      if (wasActive) {
        setActiveExplorer(false);
        showLocalExplorer();
      }
      return;
    }
    const loaded = await loadBranches();
    if (!loaded) return;
    if (wasActive) {
      window.darkStudioBeginRemoteWorkspace?.(state.repo);
      await loadTree();
      window.darkStudioShowWorkspaceEditor?.();
    } else if (activate) {
      const activated = await activateRemoteWorkspace();
      if (activated) message("Workspace remoto ativo: " + state.repo + ".", "success");
    } else {
      await loadDirectory("");
    }
  }

  async function loadRepos() {
    await runBusy("Buscando seus repositórios…", async () => {
      try {
        const data = await api(query({ action: "repos" }));
        state.repos = data.repos || [];
        renderRepos();
        message(state.repos.length + " repositórios disponíveis.", "success");
      } catch (error) {
        message(error.message, "error");
      }
    });
    if (state.repos.length === 1) {
      repoSelect.value = state.repos[0].full_name;
      // Seleciona sem ativar: o workspace remoto só troca o Explorer quando o
      // usuário confirma explicitamente.
      await selectRepo(repoSelect.value, false);
    }
  }

  async function commit() {
    const node = currentRemoteNode();
    if (state.busy || !node || !state.repo || !state.branch || !state.active) return;
    const content = editorValue();
    const path = node.remotePath;
    if (content === (node.remoteOriginal ?? "")) {
      state.dirty = false;
      syncControls();
      return message("Nenhuma alteração pendente para enviar.");
    }
    const messageText = commitMessage.value.trim();
    if (!messageText) return message("Informe uma mensagem para o commit.", "error");
    if (!await window.darkStudioNotify.confirm("Enviar as alterações de \"" + path + "\" para " + state.repo + " (" + state.branch + ")?")) return;
    await runBusy("Criando commit e enviando para o GitHub…", async () => {
      try {
        const data = await api(API, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "commit",
            repo: state.repo,
            branch: state.branch,
            message: messageText,
            files: [{ path, content }],
          }),
        });
        node.remoteOriginal = content;
        node.content = content;
        node.remoteSha = data.commit.sha;
        state.dirty = false;
        commitMessage.value = "";
        updateDiff();
        syncControls();
        message("Commit enviado: " + data.commit.sha.slice(0, 7), "success");
      } catch (error) {
        message(error.message, "error");
      }
    });
  }

  function updateDirty() {
    if (state.loadingEditor) return;
    const node = currentRemoteNode();
    if (!state.active || !node) {
      if (state.dirty) {
        state.dirty = false;
        updateDiff();
        syncControls();
      }
      return;
    }
    node.content = editorValue();
    state.dirty = node.content !== (node.remoteOriginal ?? "");
    updateDiff();
    syncControls();
  }

  function bindEditor() {
    if (!window.editor || window.editor.__remoteWorkspaceListener) return;
    window.editor.__remoteWorkspaceListener = true;
    window.editor.onDidChangeModelContent(updateDirty);
  }

  async function initialize(authStatusOverride = "") {
    const params = new URLSearchParams(location.search);
    const authStatus = authStatusOverride || params.get("github") || "";
    if (authStatus) {
      const connected = authStatus === "connected";
      message(
        connected ? "GitHub conectado." : "Não foi possível conectar ao GitHub.",
        connected ? "success" : "error",
      );
      if (params.has("github")) history.replaceState({}, "", location.pathname + location.hash);
    }
    try {
      const session = await api(query({ action: "status" }));
      state.authenticated = Boolean(session.authenticated);
      connectButton.hidden = state.authenticated;
      logoutButton.hidden = !state.authenticated;
      syncControls();
      if (state.authenticated) await loadRepos();
      else if (!authStatus) message("Conecte sua conta GitHub para começar.");
    } catch (error) {
      message(error.message, "error");
    }
  }

  connectButton.addEventListener("click", async () => {
    if (state.busy) return;
    if (window.darkStudioDesktop?.isDesktop === true) {
      if (typeof window.darkStudioDesktop.startGithubOAuth !== "function") {
        message("Atualize o aplicativo Desktop para usar a autenticação segura do GitHub.", "error");
        return;
      }
      await runBusy("Aguardando autenticação do GitHub…", async () => {
        try {
          const result = await window.darkStudioDesktop.startGithubOAuth();
          if (result?.cancelled) {
            message("Autenticação cancelada.");
            return;
          }
          if (!result?.ok) {
            message(result?.message || "Não foi possível conectar ao GitHub.", "error");
            return;
          }
          await initialize(result.status);
        } catch (error) {
          message(error.message || "Falha ao iniciar autenticação do GitHub.", "error");
        }
      });
      return;
    }

    const authUrl = new URL(AUTH, location.href);
    authUrl.searchParams.set("action", "login");
    location.href = authUrl.toString();
  });
  logoutButton.addEventListener("click", async () => {
    if (state.busy) return;
    if (state.dirty && !await window.darkStudioNotify.confirm("Desconectar descartará as alterações remotas que ainda não foram enviadas. Continuar?")) return;
    if (state.active) {
      state.dirty = false;
      await returnToLocalWorkspace();
    }
    await runBusy("Desconectando conta…", async () => {
      try {
        await api(API, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "logout" }),
        });
        state.repos = [];
        state.authenticated = false;
        renderRepos();
        state.repo = null;
        connectButton.hidden = false;
        logoutButton.hidden = true;
        message("Conta GitHub desconectada.");
      } catch (error) {
        message(error.message, "error");
      }
    });
  });
  repoSelect.addEventListener("change", () => {
    if (!state.busy) void selectRepo(repoSelect.value);
  });
  branchSelect.addEventListener("change", async () => {
    if (state.busy) return;
    if (state.dirty && !await window.darkStudioNotify.confirm("Descartar as alterações não enviadas e trocar de branch?")) {
      branchSelect.value = state.branch;
      return;
    }
    state.branch = branchSelect.value;
    state.original = "";
    state.dirty = false;
    syncControls();
    if (state.active) {
      window.darkStudioBeginRemoteWorkspace?.(state.repo);
      await loadTree();
      window.darkStudioShowWorkspaceEditor?.();
    } else {
      window.editor?.setValue("");
      await loadDirectory("");
    }
    showRemoteExplorer();
  });
  commitMessage.addEventListener("input", syncControls);
  commitButton.addEventListener("click", () => void commit());
  useWorkspaceButton.addEventListener("click", () => void activateRemoteWorkspace());
  returnLocalButton.addEventListener("click", () => void returnToLocalWorkspace());
  refreshButton.addEventListener("click", () => {
    if (state.busy || !state.repo) return;
    if (state.active) void loadTree();
    else void loadDirectory(state.path).then(showRemoteExplorer);
  });
  pullButton.addEventListener("click", () => {
    const node = currentRemoteNode();
    if (state.busy || !state.repo || !state.active || !node) return;
    void loadFile(node.remotePath);
  });

  window.addEventListener("beforeunload", (event) => {
    if (!state.active || !state.dirty) return;
    event.preventDefault();
    event.returnValue = "";
  });

  document.addEventListener("keydown", (event) => {
    const node = currentRemoteNode();
    if (!state.active || !node || !(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "s") return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (!state.dirty) return;
    const defaultMessage = "Atualiza " + node.remotePath;
    commitMessage.value = window.prompt("Mensagem do commit:", commitMessage.value || defaultMessage) || "";
    if (commitMessage.value.trim()) void commit();
  }, true);

  window.darkStudioRemoteRepositoriesExtension = {
    async setEnabled(enabled, { force = false } = {}) {
      if (enabled) return true;
      if (state.dirty && !force) {
        const confirmed = await window.darkStudioNotify.confirm(
          "Desativar Repositórios remotos? As alterações ainda não enviadas serão preservadas nas abas remotas."
        );
        if (!confirmed) return false;
      }
      if (state.active) {
        const activeLauncher = document.querySelector("#workspace-launcher-rail .workspace-launcher[aria-pressed='true']");
        const previousView = activeLauncher?.id;
        const hadPendingChanges = state.dirty;
        state.dirty = false;
        await returnToLocalWorkspace();
        state.dirty = hadPendingChanges;
        syncControls();
        const restoreView = {
          "workspace-map-launcher": "map",
          "debugger-launcher": "debugger",
        }[previousView];
        if (restoreView) window.darkStudioSetActiveView?.(restoreView);
      }
      return true;
    },
  };

  window.addEventListener("darkstudio:editor-ready", bindEditor);
  bindEditor();
  syncControls();
  if (isRemoteRepositoriesEnabled()) void initialize();
}
