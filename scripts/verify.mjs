// Verificación básica del proyecto SecondBrain.
// Revisa archivos requeridos, sintaxis de los módulos JS y
// referencias del HTML. Uso: node scripts/verify.mjs

import { existsSync, readFileSync, readdirSync } from "node:fs";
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

const jsFiles = [
  "js/data.js",
  "js/utils.js",
  "js/store.js",
  "js/backup.js",
  "js/search.js",
  "js/relations.js",
  "js/views.js",
  "js/main.js",
];

const requiredFiles = [
  "index.html",
  "styles.css",
  ...jsFiles,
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

// Cada módulo JS debe tener sintaxis válida y no puede quedar el viejo app.js.
for (const file of jsFiles) {
  const code = read(file);
  if (!code) continue;
  try {
    new vm.Script(code, { filename: file });
    ok(file + " tiene sintaxis válida");
  } catch (e) {
    fail("Error de sintaxis en " + file + ": " + e.message);
  }
}

if (existsSync(join(root, "app.js"))) {
  fail("app.js fue dividido en js/*.js; no debe existir el archivo viejo");
}

if (existsSync(join(root, "js"))) {
  const enDisco = readdirSync(join(root, "js"))
    .filter((f) => f.endsWith(".js"))
    .map((f) => "js/" + f);
  for (const f of enDisco) {
    if (!jsFiles.includes(f)) fail("Módulo JS no registrado en scripts/verify.mjs: " + f);
  }
}

// Todos los módulos deben venir en el HTML en el orden correcto.
if (html) {
  const refs = [...html.matchAll(/(?:href|src)="([^"]+)"/g)]
    .map((m) => m[1])
    .filter((u) => !/^(https?:|#|mailto:|data:)/.test(u));

  for (const ref of refs) {
    if (existsSync(join(root, ref))) ok("index.html referencia a " + ref);
    else fail("index.html referencia un archivo que no existe: " + ref);
  }

  const scriptOrder = [...html.matchAll(/<script\s+src="([^"]+)"/g)].map((m) => m[1]);
  const expected = jsFiles.join("|");
  if (scriptOrder.join("|") !== expected) {
    fail(
      "index.html debe cargar los scripts en este orden: " +
        jsFiles.join(", ") +
        " (encontrado: " +
        scriptOrder.join(", ") +
        ")"
    );
  }

  if (!html.includes('lang="es"')) fail('index.html debe tener lang="es"');

  // Cada id que usan los módulos debe existir en index.html.
  const allJs = jsFiles.map(read).join("\n");
  const usedIds = [...allJs.matchAll(/\$\("([^"]+)"\)/g)].map((m) => m[1]);
  const htmlIds = new Set(
    [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1])
  );
  for (const id of [...new Set(usedIds)]) {
    if (htmlIds.has(id)) ok("index.html tiene el id " + id);
    else fail("Los módulos usan el id inexistente " + id);
  }
}

// Restos de funciones de inteligencia artificial que no deben volver.
const forbidden = [
  "Analizar con IA",
  "aiAnswer",
  "aiSuggestBtn",
  "suggestMeta",
  "buildAnswer",
];
if (html) {
  const allSource =
    html +
    "\n" +
    jsFiles
      .map(read)
      .join("\n");
  for (const word of forbidden) {
    if (allSource.includes(word)) {
      fail("El proyecto no debe incluir funciones de IA: " + word);
    }
  }
}

if (errors.length === 0) {
  console.log("\nTodo correcto: " + requiredFiles.length + " archivos revisados.");
} else {
  console.error("\nSe encontraron " + errors.length + " problema(s).");
  process.exitCode = 1;
}
