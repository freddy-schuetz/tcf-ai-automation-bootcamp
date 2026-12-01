// Übernimmt DISABLED_TOOLS und DISABLED_TOOL_OPERATIONS aus .mcp.json.example in die eigene .mcp.json.
// Adresse und Schlüssel bleiben unverändert, ausgegeben wird kein Schlüssel.
// Aufruf im Projektordner: node .claude/sperren-abgleichen.js
// Danach die App ganz beenden, neu starten und denselben Chat wieder öffnen (n8n-mcp liest die Sperren nur beim Start).
const fs = require("fs");
const path = require("path");

const ordner = process.cwd();
const ziel = path.join(ordner, ".mcp.json");
const beispiel = path.join(ordner, ".mcp.json.example");

function lies(datei) {
  if (fs.existsSync(datei) === false) {
    console.error("Nicht gefunden: " + datei + " (im Projektordner aufrufen)");
    process.exit(1);
  }
  try {
    return JSON.parse(fs.readFileSync(datei, "utf8").replace(/^\uFEFF/, ""));
  } catch (e) {
    console.error("Kein gültiges JSON: " + datei + " (" + e.message + ")");
    process.exit(1);
  }
}

const a = lies(ziel);
const b = lies(beispiel);
let geaendert = 0;
for (const name of Object.keys(b.mcpServers || {})) {
  const quelle = (b.mcpServers[name] || {}).env || {};
  const server = (a.mcpServers || {})[name];
  if (server === undefined || typeof quelle.DISABLED_TOOLS !== "string") continue;
  server.env = server.env || {};
  for (const k of ["DISABLED_TOOLS", "DISABLED_TOOL_OPERATIONS"]) {
    if (typeof quelle[k] === "string") server.env[k] = quelle[k];
    else delete server.env[k];
  }
  geaendert++;
  console.log("Server " + name + ": DISABLED_TOOLS = " + server.env.DISABLED_TOOLS);
}
if (geaendert === 0) {
  console.error("Kein passender Server in .mcp.json gefunden, nichts geändert.");
  process.exit(1);
}
fs.writeFileSync(ziel, JSON.stringify(a, null, 2) + "\n", "utf8");
console.log("Sperren übernommen. Adresse und Schlüssel unverändert. Jetzt die App ganz beenden, neu starten und denselben Chat öffnen.");
