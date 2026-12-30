// Verificación básica del proyecto SecondBrain.
// Revisa archivos requeridos, sintaxis de app.js y referencias del HTML.
// Uso: node scripts/verify.mjs

import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import vm from "node:vm";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];

function fail(msg) {
  errors.push(msg);
  console.error("✗ " + msg);
}

function ok(msg) {
  console.log("✓ " + msg);
}

const requiredFiles = [
  "index.html",
  "styles.css",
  "app.js",
  "README.md",
  "LICENSE",
  "CHANGELOG.md",
  "CONTRIBUTING.md",
  "package.json",
  "docs/ARQUITECTURA.md",
];

for (const file of requiredFiles) {
  if (existsSync(join(root, file))) ok("Existe " + file);
  else fail("Falta el archivo " + file);
}

const read = (file) => {
  try {
    return readFileSync(join(root, file), "utf8");
  } catch (e) {
    return "";
  }
};

const html = read("index.html");
const js = read("app.js");
const css = read("styles.css");

// Sintaxis de app.js
if (js) {
  try {
    new vm.Script(js, { filename: "app.js" });
    ok("app.js tiene sintaxis válida");
  } catch (e) {
    fail("Error de sintaxis en app.js: " + e.message);
  }
}

// Referencias a archivos locales desde index.html
if (html) {
  const refs = [...html.matchAll(/(?:href|src)="([^"]+)"/g)]
    .map((m) => m[1])
    .filter((u) => !/^(https?:|#|mailto:|data:)/.test(u));

  for (const ref of refs) {
    if (existsSync(join(root, ref))) ok("index.html referencia a " + ref);
    else fail("index.html referencia un archivo que no existe: " + ref);
  }

  if (!html.includes('lang="es"')) fail('index.html debe tener lang="es"');

  // Cada id que usa app.js debe existir en index.html.
  const usedIds = [...js.matchAll(/\$\("([^"]+)"\)/g)].map((m) => m[1]);
  const htmlIds = new Set(
    [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1])
  );
  for (const id of [...new Set(usedIds)]) {
    if (htmlIds.has(id)) ok("index.html tiene el id " + id);
    else fail("app.js usa el id inexistente " + id);
  }
}

// Restos de funciones de inteligencia artificial que no deben volver
const forbidden = ["Analizar con IA", "aiAnswer", "aiSuggestBtn", "suggestMeta", "buildAnswer"];
for (const word of forbidden) {
  if (html.includes(word) || js.includes(word)) {
    fail("El proyecto no debe incluir funciones de IA: " + word);
  }
}
if (errors.length === 0) {
  console.log("\nTodo correcto: " + requiredFiles.length + " archivos revisados.");
} else {
  console.error("\nSe encontraron " + errors.length + " problema(s).");
  process.exitCode = 1;
}
