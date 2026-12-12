const API = "/.netlify/functions/github-api";
const AUTH = "/.netlify/functions/github-auth";
const root = document.getElementById("remote-repositories");
if (root) {
  const state = { repos: [], repo: null, branch: "", path: "", file: null, original: "", dirty: false };
  const $ = (selector) => root.querySelector(selector);
  const status = $("#remote-status");
  const repoSelect = $("#remote-repo");
  const branchSelect = $("#remote-branch");
  const tree = $("#remote-tree");
  const editor = $("#remote-editor");
  const diffView = $("#remote-diff");
  const pathLabel = $("#remote-file-path");
  const commitMessage = $("#remote-commit-message");
  const commitButton = $("#remote-commit");
  const connectButton = $("#remote-connect");
  const logoutButton = $("#remote-logout");

  function message(text, kind = "") {
    status.textContent = text;
    status.dataset.state = kind;
  }
  async function api(url, options) {
    const response = await fetch(url, { credentials: "same-origin", cache: "no-store", ...options });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || `Request failed (${response.status}).`);
    return data;
  }
  function query(params) {
    return `${API}?${new URLSearchParams(params)}`;
  }
  function hasDirtyFiles() { return [...state.files.values()].some((file) => file.content !== file.original) || state.dirty; }\n  function clearWorkspace() {
    state.repo = null; state.branch = ""; state.path = ""; state.file = null; state.original = ""; state.dirty = false;
    tree.replaceChildren(); editor.value = ""; editor.disabled = true; commitButton.disabled = true; diffView.textContent = "Abra um arquivo para comparar alterações.";
    pathLabel.textContent = "Nenhum arquivo aberto";\n    $("#remote-pull").disabled = true;
  }
  function renderRepos() {
    repoSelect.replaceChildren(new Option("Selecione um repositório", ""));
    for (const repo of state.repos) {
      const option = new Option(`${repo.full_name}${repo.private ? " · privado" : ""}`, repo.full_name);
      repoSelect.add(option);
    }
    repoSelect.disabled = !state.repos.length;
  }
  function renderTree(entries) {
    tree.replaceChildren();
    const parent = state.path.includes("/") ? state.path.slice(0, state.path.lastIndexOf("/")) : "";
    if (state.path) {
      const up = document.createElement("button");
      up.type = "button"; up.className = "remote-tree-item remote-tree-up"; up.textContent = "← Voltar";
      up.addEventListener("click", () => loadDirectory(parent));
      tree.append(up);
    }
    for (const entry of entries.sort((a, b) => (a.type === b.type ? a.name.localeCompare(b.name) : a.type === "dir" ? -1 : 1))) {
      const button = document.createElement("button");
      button.type = "button"; button.className = "remote-tree-item";
      button.textContent = `${entry.type === "dir" ? "▸ " : "· "}${entry.name}`;
      button.title = entry.path;
      button.addEventListener("click", () => entry.type === "dir" ? loadDirectory(entry.path) : loadFile(entry.path));
      tree.append(button);
    }
  }
  async function loadDirectory(path = "") {
    if (!state.repo) return;
    if (hasDirtyFiles() && !confirm("Descartar as alterações não enviadas?")) return;
    message("Carregando arquivos…");
    try {
      const data = await api(query({ action: "contents", repo: state.repo, path, ref: state.branch }));
      if (data.kind !== "directory") throw new Error("O caminho selecionado não é uma pasta.");
      state.path = path;
      renderTree(data.entries);
      message(`${data.entries.length} itens carregados.`, "success");
    } catch (error) { message(error.message, "error"); }
  }
  async function loadFile(path) {
    if (state.dirty && !confirm("Descartar as alterações não enviadas?")) return;
    message("Abrindo arquivo…");
    try {
      const data = await api(query({ action: "contents", repo: state.repo, path, ref: state.branch }));
      state.file = data.file; state.path = path; state.original = data.file.content; state.dirty = false;
      editor.value = state.original; editor.disabled = false; commitButton.disabled = true; diffView.textContent = "Nenhuma alteração pendente."; diffView.textContent = "Nenhuma alteração pendente.";
      pathLabel.textContent = path;
      message("Arquivo carregado.", "success");
    } catch (error) { message(error.message, "error"); }
  }
  async function loadBranches() {
    const data = await api(query({ action: "branches", repo: state.repo }));
    branchSelect.replaceChildren();
    for (const branch of data.branches) branchSelect.add(new Option(branch.name, branch.name));
    state.branch = state.repos.find((repo) => repo.full_name === state.repo)?.default_branch || data.branches[0]?.name || "";
    branchSelect.value = state.branch;
    branchSelect.disabled = !data.branches.length;
    await loadDirectory("");
  }
  async function loadRepos() {
    message("Buscando seus repositórios…");
    try {
      const data = await api(query({ action: "repos" }));
      state.repos = data.repos || [];
      renderRepos();
      message(`${state.repos.length} repositórios disponíveis.`, "success");
      if (state.repos.length === 1) {
        repoSelect.value = state.repos[0].full_name;
        await selectRepo(repoSelect.value);
      }
    } catch (error) { message(error.message, "error"); }
  }
  async function selectRepo(name) {
    if (hasDirtyFiles() && !confirm("Descartar as alterações não enviadas?")) { repoSelect.value = state.repo || ""; return; }
    clearWorkspace();
    state.repo = name;
    if (!name) return;
    try { await loadBranches(); }
    catch (error) { message(error.message, "error"); }
  }
  function updateDirty() {
    state.dirty = Boolean(state.file && editor.value !== state.original);
    const oldLines = state.original.split("\n");
    const newLines = editor.value.split("\n");
    let prefix = 0;
    while (prefix < oldLines.length && prefix < newLines.length && oldLines[prefix] === newLines[prefix]) prefix += 1;
    let oldEnd = oldLines.length - 1, newEnd = newLines.length - 1;
    while (oldEnd >= prefix && newEnd >= prefix && oldLines[oldEnd] === newLines[newEnd]) { oldEnd -= 1; newEnd -= 1; }
    diffView.textContent = state.dirty
      ? ["--- original", "+++ alterações", ...oldLines.slice(prefix, oldEnd + 1).map((line) => `- ${line}`), ...newLines.slice(prefix, newEnd + 1).map((line) => `+ ${line}`)].join("\n")
      : "Nenhuma alteração pendente.";

    commitButton.disabled = !state.dirty || !commitMessage.value.trim();
    pathLabel.textContent = state.file ? `${state.file.path}${state.dirty ? " • Alterado" : ""}` : "Nenhum arquivo aberto";
  }
  async function commit() {
    if (!state.file || !state.dirty || !state.repo || !state.branch) return;
    const messageText = commitMessage.value.trim();
    if (!messageText) return message("Informe uma mensagem para o commit.", "error");
    if (!confirm(`Enviar as alterações de "${state.file.path}" para ${state.repo} (${state.branch})?`)) return;
    commitButton.disabled = true;
    message("Criando commit e enviando para o GitHub…");
    try {
      const data = await api(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
        action: "commit", repo: state.repo, branch: state.branch, message: messageText,
        files: [{ path: state.file.path, content: editor.value }],
      }) });
      state.original = editor.value; state.dirty = false; state.file.content = editor.value;
      commitMessage.value = ""; updateDirty();
      message(`Commit enviado: ${data.commit.sha.slice(0, 7)}`, "success");
    } catch (error) { updateDirty(); message(error.message, "error"); }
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
      connectButton.hidden = session.authenticated;
      logoutButton.hidden = !session.authenticated;
      repoSelect.disabled = !session.authenticated;
      if (session.authenticated) await loadRepos();
      else message("Conecte sua conta GitHub para começar.");
    } catch (error) { message(error.message, "error"); }
  }

  connectButton.addEventListener("click", () => { location.href = `${AUTH}?action=login`; });
  logoutButton.addEventListener("click", async () => {
    try {
      await api(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "logout" }) });
      state.repos = []; renderRepos(); clearWorkspace();
      connectButton.hidden = false; logoutButton.hidden = true;
      message("Conta GitHub desconectada.");
    } catch (error) { message(error.message, "error"); }
  });
  repoSelect.addEventListener("change", () => void selectRepo(repoSelect.value));
  branchSelect.addEventListener("change", async () => {
    if (hasDirtyFiles() && !confirm("Descartar as alterações não enviadas e trocar de branch?")) {
      branchSelect.value = state.branch; return;
    }
    state.branch = branchSelect.value; state.file = null; state.original = ""; state.dirty = false;
    editor.value = ""; editor.disabled = true; commitButton.disabled = true; diffView.textContent = "Abra um arquivo para comparar alterações.";
    pathLabel.textContent = "Nenhum arquivo aberto";
    await loadDirectory("");
  });
  editor.addEventListener("input", updateDirty);
  commitMessage.addEventListener("input", updateDirty);
  commitButton.addEventListener("click", () => void commit());
  $("#remote-refresh").addEventListener("click", () => state.repo && void loadDirectory(state.path));
  void initialize();
}