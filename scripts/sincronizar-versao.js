const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const packagePath = path.join(root, "package.json");
const versionPath = path.join(root, "Extras", "Assets", "version.json");

const manifest = JSON.parse(fs.readFileSync(versionPath, "utf8"));
if (manifest.product !== "DarkStudio" || typeof manifest.version !== "string") {
  throw new Error("Extras/Assets/version.json não contém os metadados válidos do DarkStudio.");
}

const match = manifest.version.match(/^(\d{2})\.(\d{2})\.(\d{2})$/);
if (!match) {
  throw new Error("A versão em Extras/Assets/version.json deve usar o formato DD.MM.YY.");
}

const [, dayText, monthText, yearText] = match;
const day = Number(dayText);
const month = Number(monthText);
const year = 2000 + Number(yearText);
const date = new Date(Date.UTC(year, month - 1, day));

if (
  date.getUTCFullYear() !== year ||
  date.getUTCMonth() !== month - 1 ||
  date.getUTCDate() !== day
) {
  throw new Error("Extras/Assets/version.json contém uma data inválida.");
}

// Electron Builder requires a numeric three-part version; derive it from the manifest.
const packageJson = JSON.parse(fs.readFileSync(packagePath, "utf8"));
packageJson.version = yearText + "." + monthText + "." + dayText;
fs.writeFileSync(packagePath, JSON.stringify(packageJson, null, 2) + "\n", "utf8");

console.log("Versão do instalador sincronizada: " + packageJson.version +
  " (versão do app: " + manifest.version + ").");
