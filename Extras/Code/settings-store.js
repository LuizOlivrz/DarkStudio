const DEFAULT_PREFERENCES = {
  "darkstudio-language":"", theme:"dark", autoTheme:true, wallpaperColorsEnabled:false,
  borderColor:"#5d00ff", accentColor:"#5d00ff", borderColorCustomized:false, accentColorCustomized:false,
  wallpaperPrimaryColor:"#5d00ff", wallpaperSecondaryColor:"#5d00ff", bgEnabled:false, bgImageData:"",
  bgBlur:10, autoBackground:false, signature:"LUIZzz", signatureGoogleFont:"",
  "darkstudio-mini-players-enabled":true, "system-now-playing-enabled":false,
  "darkstudio_empty_file_auto_delete_enabled":false, "darkstudio_empty_file_auto_delete_minutes":15, "show-ghost-files":false,
  devMode:false, nightcoder_system_prompt:"", nightcoder_terminal_auto_approve:false,
};
const DEFAULT_SETTINGS = {
  $schemaVersion:1,
  preferences:{...DEFAULT_PREFERENCES},
  codeLanguage:{
    code:"Problemas encontrados: {problems} ● {language} ● Linhas: {lines}",
    text:"Caracteres: {characters} ● {filename} ● Linhas: {lines}",
  },
};
const DEFAULT_KEYS = {$schemaVersion:1,shortcuts:{toggleSettings:"Ctrl+,",closeSavedTabs:"Ctrl+K U",gotoLine:"Ctrl+L",cycleEditorTab:"Ctrl+Tab",closeAllTabs:"Ctrl+Shift+W",closeTab:"Ctrl+W",saveCode:"Ctrl+S",openMindMap:"Ctrl+Alt+E",openGitLens:"Ctrl+Alt+C",openDebugger:"Ctrl+Alt+D",openMapAlternative:"Ctrl+Shift+X",executeCode:"Ctrl+`",toggleTerminal:"Ctrl+Shift+`",toggleNightCoder:"Ctrl+I"}};
const preferenceKeys = new Set(Object.keys(DEFAULT_PREFERENCES));
const nativeStorage = {
  getItem:localStorage.getItem.bind(localStorage),
  setItem:localStorage.setItem.bind(localStorage),
  removeItem:localStorage.removeItem.bind(localStorage),
};
let settings=structuredClone(DEFAULT_SETTINGS), keys=structuredClone(DEFAULT_KEYS);
let draft=null, draftKeys=null, editing=false, dirty=false, initialized=false, writeQueue=Promise.resolve();
let lastSettingsText="", lastKeysText="";

function validTemplate(value,allowed) {
  if(typeof value!=="string"||value.length>300)return false;
  const tokens=[...value.matchAll(/\{([^{}]+)\}/g)].map(match=>match[1]);
  return !tokens.some(token=>!allowed.includes(token))&&allowed.every(token=>tokens.filter(item=>item===token).length===1);
}
function normalizeSettings(value) {
  if (!value || typeof value!=="object" || Array.isArray(value)) throw new Error("settings.json inválido.");
  const source=value.preferences && typeof value.preferences==="object" && !Array.isArray(value.preferences) ? value.preferences : {};
  const preferences={...DEFAULT_PREFERENCES};
  for (const [key, fallback] of Object.entries(DEFAULT_PREFERENCES)) {
    if (typeof source[key]===typeof fallback) preferences[key]=source[key];
  }
  for (const [key,item] of Object.entries(source)) {
    if (!(key in preferences) && ["string","number","boolean"].includes(typeof item)) preferences[key]=item;
  }
  const language=value.codeLanguage && typeof value.codeLanguage==="object" ? value.codeLanguage : {};
  return {...value,$schemaVersion:1,preferences,codeLanguage:{
    code:validTemplate(language.code,["problems","language","lines"])?language.code:DEFAULT_SETTINGS.codeLanguage.code,
    text:validTemplate(language.text,["characters","filename","lines"])?language.text:DEFAULT_SETTINGS.codeLanguage.text,
  }};
}
function normalizeKeys(value) {
  if (!value || typeof value!=="object" || Array.isArray(value)) throw new Error("keys.json inválido.");
  const shortcuts=value.shortcuts && typeof value.shortcuts==="object" && !Array.isArray(value.shortcuts)?value.shortcuts:{};
  const valid={};
  const used=new Set();
  for (const [action,shortcut] of Object.entries(shortcuts)) {
    if (!/^[a-z][a-zA-Z0-9._-]{0,79}$/.test(action) || typeof shortcut!=="string" || shortcut.length>80) continue;
    const normalized=shortcut.trim().toLowerCase();
    if(normalized&&used.has(normalized))continue;
    if(normalized)used.add(normalized);
    valid[action]=shortcut.trim();
  }
  return {...value,$schemaVersion:1,shortcuts:valid};
}
async function readWebFiles() {
  if (!navigator.storage?.getDirectory) throw new Error("Este navegador não oferece armazenamento de arquivos local (OPFS).");
  const root=await navigator.storage.getDirectory();
  const extras=await root.getDirectoryHandle("Extras",{create:true});
  const directory=await extras.getDirectoryHandle("settings",{create:true});
  const read=async name=>{try{return await (await (await directory.getFileHandle(name)).getFile()).text();}catch(error){if(error.name==="NotFoundError")return null;throw error;}};
  return {directory,settingsText:await read("settings.json"),keysText:await read("keys.json")};
}
async function writeWebFiles(settingsText,keysText) {
  const {directory}=await readWebFiles();
  for (const [name,content] of [["settings.json",settingsText],["keys.json",keysText]]) {
    const handle=await directory.getFileHandle(name,{create:true}), writable=await handle.createWritable();
    await writable.write(content); await writable.close();
  }
}
async function writeFiles() {
  const settingsText=JSON.stringify(settings,null,2)+"\n", keysText=JSON.stringify(keys,null,2)+"\n";
  writeQueue=writeQueue.catch(()=>{}).then(async()=>{
    if (window.darkStudioDesktop?.isDesktop) {
      const result=await window.darkStudioDesktop.writeSettingsFiles({settings,keys});
      if (!result?.ok) throw new Error(result?.message||"Falha ao salvar arquivos de configuração.");
    } else await writeWebFiles(settingsText,keysText);
    lastSettingsText=settingsText; lastKeysText=keysText;
  });
  return writeQueue;
}
const activeSettings=()=>editing&&draft?draft:settings;
const activeKeys=()=>editing&&draftKeys?draftKeys:keys;
function dispatchChange(source="application") {
  window.dispatchEvent(new CustomEvent("darkstudio:settingschange",{detail:{source,settings:structuredClone(activeSettings()),keys:structuredClone(activeKeys()),dirty}}));
  if (typeof window.darkStudioSyncSettingsDirty === "function") {
    window.darkStudioSyncSettingsDirty();
  } else {
    window.darkStudioDesktop?.setSettingsDirty?.(dirty);
  }
}
function parseValue(key,raw) {
  const fallback=DEFAULT_PREFERENCES[key];
  if (typeof fallback==="boolean") return raw==="true";
  if (typeof fallback==="number") {const number=Number(raw);return Number.isFinite(number)?number:fallback;}
  return raw;
}
function setPreference(key,raw) {
  const target=activeSettings(), value=parseValue(key,String(raw));
  if (Object.is(target.preferences[key],value)) return;
  target.preferences[key]=value;
  if (editing) dirty=true; else settings=normalizeSettings(target);
  dispatchChange();
  if (!editing) void writeFiles().catch(error=>console.error("DarkStudio: falha ao salvar settings.json.",error));
}
function removePreference(key) {
  const target=activeSettings();
  if (!(key in target.preferences)) return;
  delete target.preferences[key];
  if (editing) dirty=true; else settings=normalizeSettings(target);
  dispatchChange();
  if (!editing) void writeFiles().catch(error=>console.error("DarkStudio: falha ao salvar settings.json.",error));
}
function installStorageAdapter() {
  Object.defineProperties(localStorage,{
    getItem:{configurable:true,value(key){const name=String(key);if(!preferenceKeys.has(name))return nativeStorage.getItem(name);const value=activeSettings().preferences[name];return value===undefined||value===null?null:String(value);}},
    setItem:{configurable:true,value(key,value){const name=String(key);if(!preferenceKeys.has(name))return nativeStorage.setItem(name,value);setPreference(name,value);}},
    removeItem:{configurable:true,value(key){const name=String(key);if(!preferenceKeys.has(name))return nativeStorage.removeItem(name);removePreference(name);}},
  });
}
async function readInitialFiles() {
  if (window.darkStudioDesktop?.isDesktop) return window.darkStudioDesktop.readSettingsFiles();
  const web=await readWebFiles();
  let settingsText=web.settingsText, keysText=web.keysText;
  if (!settingsText) {const response=await fetch("Extras/settings/settings.json",{cache:"no-store"});if(!response.ok)throw new Error("Não foi possível carregar settings.json.");settingsText=await response.text();}
  if (!keysText) {const response=await fetch("Extras/settings/keys.json",{cache:"no-store"});if(!response.ok)throw new Error("Não foi possível carregar keys.json.");keysText=await response.text();}
  return {settings:JSON.parse(settingsText),keys:JSON.parse(keysText),initialized:web.settingsText!==null};
}
export async function initializeSettingsStore() {
  if (initialized) return;
  const loaded=await readInitialFiles();
  settings=normalizeSettings(loaded.settings); keys=normalizeKeys(loaded.keys);
  if (!loaded.initialized) {
    for (const key of preferenceKeys) {const legacy=nativeStorage.getItem(key);if(legacy!==null)settings.preferences[key]=parseValue(key,legacy);}
    await writeFiles();
  } else {
    lastSettingsText=JSON.stringify(settings,null,2)+"\n"; lastKeysText=JSON.stringify(keys,null,2)+"\n";
  }
  initialized=true; installStorageAdapter();
  if (window.darkStudioDesktop?.onSettingsFilesChanged) window.darkStudioDesktop.onSettingsFilesChanged(()=>void reloadSettingsFiles());
  else window.setInterval(()=>void reloadSettingsFiles(),1800);
  window.addEventListener("beforeunload",event=>{if(!dirty)return;event.preventDefault();event.returnValue="";});
  dispatchChange("initial");
}
export function beginSettingsSession() {if(!initialized||editing)return;draft=structuredClone(settings);draftKeys=structuredClone(keys);editing=true;dirty=false;dispatchChange("session-start");}
export async function saveSettingsSession() {
  if (!editing)return;
  const previousSettings=settings, previousKeys=keys;
  settings=normalizeSettings(draft||settings);
  keys=normalizeKeys(draftKeys||keys);
  try {
    await writeFiles();
  } catch(error) {
    settings=previousSettings;
    keys=previousKeys;
    dirty=true;
    dispatchChange("save-error");
    throw error;
  }
  draft=null;draftKeys=null;editing=false;dirty=false;
  dispatchChange("saved");
}
export function discardSettingsSession() {if(!editing)return;draft=null;draftKeys=null;editing=false;dirty=false;dispatchChange("discarded");}
export function hasPendingSettingsChanges(){return dirty;}
export function getSettingsSnapshot(){return {settings:structuredClone(activeSettings()),keys:structuredClone(activeKeys())};}
export function updateCodeLanguage(kind,template){
  const allowed={code:["problems","language","lines"],text:["characters","filename","lines"]};
  if(!Object.prototype.hasOwnProperty.call(allowed,kind)||typeof template!=="string"||template.length>300)throw new Error("Modelo Code Language inválido.");
  const tokens=[...template.matchAll(/\{([^{}]+)\}/g)].map(match=>match[1]);
  if(tokens.some(token=>!allowed[kind].includes(token))||allowed[kind].some(token=>tokens.filter(item=>item===token).length!==1)){
    throw new Error("Mantenha cada variável obrigatória exatamente uma vez e use as chaves em inglês.");
  }
  const target=activeSettings();
  if(target.codeLanguage[kind]===template)return;
  target.codeLanguage[kind]=template;
  if(editing)dirty=true;else settings=normalizeSettings(target);
  dispatchChange("code-language");
  if(!editing)void writeFiles().catch(error=>console.error("DarkStudio: falha ao salvar settings.json.",error));
}
export function getShortcut(action){
  return Object.prototype.hasOwnProperty.call(activeKeys().shortcuts,action)
    ? activeKeys().shortcuts[action]
    : DEFAULT_KEYS.shortcuts[action]||"";
}
export function setShortcut(action,shortcut){
  if(!/^[a-z][a-zA-Z0-9._-]{0,79}$/.test(action)||typeof shortcut!=="string"||shortcut.length>80)throw new Error("Atalho inválido.");
  const value=shortcut.trim();
  const collision=Object.entries(activeKeys().shortcuts).find(([name,current])=>name!==action&&current.toLowerCase()===value.toLowerCase());
  if(value&&collision)throw new Error("Este atalho já está atribuído a outra ação.");
  const target=activeKeys();target.shortcuts[action]=value;
  if(editing)dirty=true;else keys=normalizeKeys(target);
  dispatchChange("shortcut");
  if(!editing)void writeFiles().catch(error=>console.error("DarkStudio: falha ao salvar keys.json.",error));
}
export function resetShortcuts(){
  const target=activeKeys();target.shortcuts={...DEFAULT_KEYS.shortcuts};
  if(editing)dirty=true;else keys=normalizeKeys(target);
  dispatchChange("shortcuts-reset");
  if(!editing)void writeFiles().catch(error=>console.error("DarkStudio: falha ao salvar keys.json.",error));
}
window.darkStudioSettingsFiles = Object.freeze({
  getSnapshot:getSettingsSnapshot,
  getSettingsJsonText,
  getKeysJsonText,
  replaceSettingsFromJson,
  replaceKeysFromJson,
  getShortcut,
  setShortcut,
  resetShortcuts,
  updateCodeLanguage,
});
export function getSettingsJsonText() {
  return JSON.stringify(activeSettings(), null, 2) + "\n";
}
export function getKeysJsonText() {
  return JSON.stringify(activeKeys(), null, 2) + "\n";
}
export async function replaceSettingsFromJson(text) {
  if(typeof text!=="string"||text.length>20_000_000)throw new Error("settings.json excede o limite permitido.");
  const raw=JSON.parse(text);
  const language=raw?.codeLanguage||{};
  if(language.code!==undefined&&!validTemplate(language.code,["problems","language","lines"]))throw new Error("O modelo de código precisa conter {problems}, {language} e {lines}, uma vez cada.");
  if(language.text!==undefined&&!validTemplate(language.text,["characters","filename","lines"]))throw new Error("O modelo de texto precisa conter {characters}, {filename} e {lines}, uma vez cada.");
  const parsed=normalizeSettings(raw);
  if(editing){draft=parsed;dirty=true;}else{
    const previous=settings;
    settings=parsed;
    try{await writeFiles();}catch(error){settings=previous;throw error;}
  }
  dispatchChange("json-editor");
}
export async function replaceKeysFromJson(text) {
  if(typeof text!=="string"||text.length>250_000)throw new Error("keys.json excede o limite permitido.");
  const raw=JSON.parse(text);
  const shortcuts=raw?.shortcuts&&typeof raw.shortcuts==="object"?raw.shortcuts:{};
  const seen=new Map();
  for(const [action,shortcut] of Object.entries(shortcuts)){
    if(typeof shortcut!=="string"||!shortcut.trim())continue;
    const normalized=shortcut.trim().toLowerCase();
    if(seen.has(normalized))throw new Error(`O atalho "${shortcut}" está repetido em "${seen.get(normalized)}" e "${action}".`);
    seen.set(normalized,action);
  }
  const parsed=normalizeKeys(raw);
  if(editing){draftKeys=parsed;dirty=true;}else{
    const previous=keys;
    keys=parsed;
    try{await writeFiles();}catch(error){keys=previous;throw error;}
  }
  dispatchChange("keys-editor");
}
async function reloadSettingsFiles() {
  if(!initialized)return;
  try {
    let nextSettingsText,nextKeysText;
    if(window.darkStudioDesktop?.isDesktop){const loaded=await window.darkStudioDesktop.readSettingsFiles();nextSettingsText=JSON.stringify(loaded.settings,null,2)+"\n";nextKeysText=JSON.stringify(loaded.keys,null,2)+"\n";}
    else {const loaded=await readWebFiles();nextSettingsText=loaded.settingsText;nextKeysText=loaded.keysText;}
    if(!nextSettingsText||!nextKeysText||(nextSettingsText===lastSettingsText&&nextKeysText===lastKeysText))return;
    if(dirty){window.dispatchEvent(new CustomEvent("darkstudio:settingsexternalchange"));return;}
    settings=normalizeSettings(JSON.parse(nextSettingsText));keys=normalizeKeys(JSON.parse(nextKeysText));
    if(editing){draft=structuredClone(settings);draftKeys=structuredClone(keys);}
    lastSettingsText=JSON.stringify(settings,null,2)+"\n";lastKeysText=JSON.stringify(keys,null,2)+"\n";dispatchChange("external");
  } catch(error){console.error("DarkStudio: falha ao sincronizar settings.json/keys.json.",error);}
}
