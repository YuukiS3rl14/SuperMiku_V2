import { readFileSync, readdirSync } from "node:fs";
import { posix } from "node:path";
import { spawnSync } from "node:child_process";

const ignored = new Set([".git", ".venv", "node_modules", "tmp", "playwright-report", "test-results"]);

function filesIn(directory) {
  return readdirSync(directory || ".", { withFileTypes: true }).flatMap(entry => {
    if (ignored.has(entry.name)) return [];
    const path = posix.join(directory, entry.name);
    if (entry.isDirectory()) return filesIn(path);
    return entry.isFile() ? [path] : [];
  });
}

const files = new Set(filesIn(""));
const errors = [];
let scripts = 0;
let links = 0;

function checkReference(source, destination) {
  const reference = destination.split(/[?#]/, 1)[0];
  if (!reference || /^[a-z][a-z\d+.-]*:/i.test(reference) || reference.startsWith("//")) return;
  links++;
  const path = posix.normalize(posix.join(posix.dirname(source), decodeURIComponent(reference)));
  if (!files.has(path)) errors.push(source + " → recurso inexistente o con mayúsculas distintas: " + destination);
}

for (const file of files) {
  if (/\.[cm]?js$/.test(file)) {
    scripts++;
    const result = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
    if (result.status !== 0) errors.push(result.stderr || String(result.error));
  } else if (file.endsWith(".html")) {
    const html = readFileSync(file, "utf8").replace(/<!--[\s\S]*?-->/g, "");
    for (const match of html.matchAll(/<(?:script|link|img|iframe)\b[^>]*?\b(?:src|href)\s*=\s*["']([^"']+)["']/gi)) {
      checkReference(file, match[1]);
    }
  } else if (file.endsWith(".md")) {
    const markdown = readFileSync(file, "utf8").replace(/^\s*```[\s\S]*?^\s*```/gm, "");
    for (const match of markdown.matchAll(/\[[^\]\r\n]*\]\((<[^>]+>|[^)\s]+)\)/g)) {
      checkReference(file, match[1].replace(/^<|>$/g, ""));
    }
  }
}

const maps = readFileSync("maps.js", "utf8");
for (let world = 1; world <= 8; world++) {
  for (let level = 1; level <= 4; level++) {
    const name = "World" + world + level;
    if (!new RegExp("^function " + name + "\\(", "m").test(maps)) errors.push("Falta el mapa " + name);
  }
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else {
  console.log(scripts + " archivos JavaScript, " + links + " referencias locales y 32 mapas verificados.");
}
