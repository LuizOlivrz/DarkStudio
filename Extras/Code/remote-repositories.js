const API = "/.netlify/functions/github-api";
const AUTH = "/.netlify/functions/github-auth";
const root = document.getElementById("remote-repositories");

if (root) {
  const state = {
    repos: [],
    repo: null,
    branch: "",
    path: "",
    file: null,
    original: "",
    dirty: false,
    busy: false,
    authenticated: false,
    active: false,
    loadingEditor: false,
    desktopTreeHidden: null,
    graphButtonHidden: null,
    localExplorerHidden: null,
  };

  const $ = (selector) => root.querySelector(selector);
  const status = $("#remote-status");
  const explorerStatus = document.getElementById("remote-explorer-status");
  const repoSelect = $("#remote-repo");
  const branchSelect = $("#remote-branch");
  const tree = document.getElementById("remote-tree");
  const remoteExplorer = document.getElementById("remote-explorer-files");
  const localExplorer = document.getElementById("explorer-files");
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
    if (explorerStatus) {
      explorerStatus.textContent = text;
      explorerStatus.dataset.state = kind;
    }
  }

  async function api(url, options) {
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

  async function discardPendingChanges() {
    if (!state.dirty) return true;
    if (!await window.darkStudioNotify.confirm("Descartar as alterações remotas não enviadas?")) return false;
    if (state.active && window.editor?.setValue) {
      state.loadingEditor = true;
      window.editor.setValue(state.original);
      state.loadingEditor = false;
    }
    if (state.file) state.file.content = state.original;
    state.dirty = false;
    updateDiff();
    syncControls();
    return true;
  }

  function updateDiff() {
    if (!state.file || !state.active) {
      diffView.textContent = "Abra um arquivo remoto para comparar alterações.";
      return;
    }
    const current = editorValue();
    const oldLines = state.original.split("\n");
    const newLines = current.split("\n");
    let prefix = 0;
    while (prefix < oldLines.length && prefix < newLines.length && oldLines[prefix] === newLines[prefix]) prefix += 1;
    let oldEnd = oldLines.length - 1;
    let newEnd = newLines.length - 1;
    while (oldEnd >= prefix && newEnd >= prefix && oldLines[oldEnd] === newLines[newEnd]) {
      oldEnd -= 1;
      newEnd -= 1;
    }
    diffView.textContent = state.dirty
      ? ["--- original", "+++ alterações", ...oldLines.slice(prefix, oldEnd + 1).map((line) => "- " + line), ...newLines.slice(prefix, newEnd + 1).map((line) => "+ " + line)].join("\n")
      : "Nenhuma alteração pendente.";
  }

  function syncControls() {
    const hasRepo = Boolean(state.repo);
    const hasFile = Boolean(state.file);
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
    pathLabel.textContent = state.file
      ? state.file.path + (state.dirty ? " · Alterado" : "")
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
    if (active && state.localExplorerHidden === null) state.localExplorerHidden = localExplorer?.hidden ?? false;
    if (localExplorer) localExplorer.hidden = active;
    if (remoteExplorer) remoteExplorer.hidden = !active;
    const editorTabs = document.getElementById("editor-tabs");
    const desktopTree = document.getElementById("desktop-folder-tree");
    const graphButton = document.getElementById("explorer-graph-button");
    if (editorTabs) editorTabs.hidden = active;
    if (active) {
      if (state.desktopTreeHidden === null) state.desktopTreeHidden = desktopTree?.hidden ?? true;
      if (state.graphButtonHidden === null) state.graphButtonHidden = graphButton?.hidden ?? false;
      if (desktopTree) desktopTree.hidden = true;
      if (graphButton) graphButton.hidden = true;
      window.darkStudioRefreshWorkspaceExplorer?.();
      window.dispatchEvent(new CustomEvent("darkstudio:remote-workspace-opened", {
        detail: { remoteRepository: state.repo, branch: state.branch },
      }));
      window.darkStudioShowWorkspaceEditor?.();
    } else {
      if (desktopTree && state.desktopTreeHidden !== null) desktopTree.hidden = state.desktopTreeHidden;
      if (graphButton && state.graphButtonHidden !== null) graphButton.hidden = state.graphButtonHidden;
      state.desktopTreeHidden = null;
      state.graphButtonHidden = null;
      window.darkStudioRefreshWorkspaceExplorer?.();
      if (localExplorer && state.localExplorerHidden !== null) localExplorer.hidden = state.localExplorerHidden;
      state.localExplorerHidden = null;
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
    showRemoteExplorer();
    await ensureEditor();
    if (state.file && state.dirty) {
      state.loadingEditor = true;
      window.editor?.setValue(state.file.content || "");
      state.loadingEditor = false;
      updateDiff();
    } else if (!state.file) {
      window.editor?.setValue("");
      document.getElementById("workspace-empty-state")?.setAttribute("hidden", "");
      const editorInput = document.getElementById("Editor-Input");
      if (editorInput) editorInput.hidden = false;
    }
    message("Workspace remoto ativo: " + state.repo + " (" + state.branch + ").", "success");
    return true;
  }

  async function returnToLocalWorkspace() {
    if (state.dirty && !await window.darkStudioNotify.confirm("Há alterações remotas não enviadas. Voltar ao workspace local e mantê-las pendentes?")) return;
    if (state.active && state.file) state.file.content = editorValue();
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
    if (state.dirty && !await discardPendingChanges()) return;
    await runBusy("Abrindo arquivo no editor…", async () => {
      try {
        const data = await api(query({ action: "contents", repo: state.repo, path, ref: state.branch }));
        if (data.kind !== "file" || typeof data.file?.content !== "string") throw new Error("O GitHub não retornou um arquivo de texto compatível.");
        const monaco = await ensureEditor();
        if (!monaco) throw new Error("O editor não pôde ser inicializado.");
        state.file = data.file;
        state.path = path.includes("/") ? path.slice(0, path.lastIndexOf("/")) : "";
        state.original = data.file.content;
        state.dirty = false;
        state.loadingEditor = true;
        monaco.setValue(data.file.content);
        state.loadingEditor = false;
        window.darkStudioRefreshEditorUI?.();
        monaco.focus?.();
        window.darkStudioShowWorkspaceEditor?.();
        showRemoteExplorer();
        updateDiff();
        message("Arquivo remoto aberto no Monaco Editor.", "success");
      } catch (error) {
        state.loadingEditor = false;
        message(error.message, "error");
      }
    });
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
    if (loaded) await loadDirectory("");
    return loaded;
  }

  async function selectRepo(name) {
    if (state.dirty && !await window.darkStudioNotify.confirm("Descartar as alterações remotas não enviadas?")) {
      repoSelect.value = state.repo || "";
      return;
    }
    if (state.active && name !== state.repo && !await window.darkStudioNotify.confirm("Trocar o repositório remoto ativo? O workspace local continuará preservado.")) {
      repoSelect.value = state.repo || "";
      return;
    }
    state.repo = name || null;
    state.branch = "";
    state.path = "";
    state.file = null;
    state.original = "";
    state.dirty = false;
    tree.replaceChildren();
    branchSelect.replaceChildren();
    if (state.active) {
      window.editor?.setValue("");
      message("Carregando o novo repositório…");
    }
    syncControls();
    if (!name) return;
    const loaded = await loadBranches();
    if (loaded) {
      const activated = state.active || await activateRemoteWorkspace();
      if (activated) {
        showRemoteExplorer();
        message("Workspace remoto ativo: " + state.repo + ".", "success");
      }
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
      await selectRepo(repoSelect.value);
    }
  }

  async function commit() {
    if (state.busy || !state.file || !state.dirty || !state.repo || !state.branch || !state.active) return;
    const messageText = commitMessage.value.trim();
    if (!messageText) return message("Informe uma mensagem para o commit.", "error");
    if (!await window.darkStudioNotify.confirm("Enviar as alterações de \"" + state.file.path + "\" para " + state.repo + " (" + state.branch + ")?")) return;
    await runBusy("Criando commit e enviando para o GitHub…", async () => {
      try {
        const content = editorValue();
        const data = await api(API, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "commit",
            repo: state.repo,
            branch: state.branch,
            message: messageText,
            files: [{ path: state.file.path, content }],
          }),
        });
        state.original = content;
        state.file.content = content;
        state.dirty = false;
        commitMessage.value = "";
        updateDiff();
        message("Commit enviado: " + data.commit.sha.slice(0, 7), "success");
      } catch (error) {
        message(error.message, "error");
      }
    });
  }

  function updateDirty() {
    if (!state.active || !state.file || state.loadingEditor) return;
    state.dirty = editorValue() !== state.original;
    updateDiff();
    syncControls();
  }

  function bindEditor() {
    if (!window.editor || window.editor.__remoteWorkspaceListener) return;
    window.editor.__remoteWorkspaceListener = true;
    window.editor.onDidChangeModelContent(updateDirty);
  }

  async function initialize() {
    const params = new URLSearchParams(location.search);
    if (params.has("github")) {
      const connected = params.get("github") === "connected";
      message(connected ? "GitHub conectado." : "Não foi possível conectar ao GitHub.", connected ? "success" : "error");
      history.replaceState({}, "", location.pathname + location.hash);
    }
    try {
      const session = await api(query({ action: "status" }));
      state.authenticated = Boolean(session.authenticated);
      connectButton.hidden = state.authenticated;
      logoutButton.hidden = !state.authenticated;
      syncControls();
      if (state.authenticated) await loadRepos();
      else message("Conecte sua conta GitHub para começar.");
    } catch (error) {
      message(error.message, "error");
    }
  }

  connectButton.addEventListener("click", () => {
    if (!state.busy) location.href = AUTH + "?action=login";
  });
  logoutButton.addEventListener("click", async () => {
    if (state.busy) return;
    if (state.dirty && !await window.darkStudioNotify.confirm("Desconectar descartará as alterações remotas que ainda não foram enviadas. Continuar?")) return;
    if (state.active) {
      state.dirty = false;
      state.file = null;
      void returnToLocalWorkspace();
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
        if (state.active) void returnToLocalWorkspace();
        state.repo = null;
        state.file = null;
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
    state.file = null;
    state.original = "";
    state.dirty = false;
    window.editor?.setValue("");
    syncControls();
    await loadDirectory("");
    showRemoteExplorer();
  });
  commitMessage.addEventListener("input", syncControls);
  commitButton.addEventListener("click", () => void commit());
  useWorkspaceButton.addEventListener("click", () => void activateRemoteWorkspace());
  returnLocalButton.addEventListener("click", () => void returnToLocalWorkspace());
  refreshButton.addEventListener("click", () => {
    if (!state.busy && state.repo) {
      void loadDirectory(state.path).then(showRemoteExplorer);
    }
  });
  pullButton.addEventListener("click", () => {
    if (state.busy || !state.repo || !state.file || !state.active) return;
    void loadFile(state.file.path);
  });

  window.addEventListener("beforeunload", (event) => {
    if (!state.active || !state.dirty) return;
    event.preventDefault();
    event.returnValue = "";
  });

  document.addEventListener("keydown", (event) => {
    if (!state.active || !state.file || !(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "s") return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (!state.dirty) return;
    const defaultMessage = "Atualiza " + state.file.path;
    commitMessage.value = window.prompt("Mensagem do commit:", commitMessage.value || defaultMessage) || "";
    if (commitMessage.value.trim()) void commit();
  }, true);

  tree?.remove();
  remoteExplorer?.appendChild(tree);
  for (const element of [pathLabel, diffView, $("#remote-commit-row"), returnLocalButton]) {
    if (element) remoteExplorer?.appendChild(element);
  }
  $("#remote-workspace")?.remove();
  window.addEventListener("darkstudio:editor-ready", bindEditor);
  bindEditor();
  syncControls();
  void initialize();
}
