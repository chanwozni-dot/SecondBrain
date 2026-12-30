(() => {
  "use strict";

  // ---------------------------------------------------------------
  // Copia de seguridad: exportar todas las notas a un archivo JSON
  // e importarlas de vuelta sin perder lo que ya existe.
  // ---------------------------------------------------------------

  const SB = (window.SB = window.SB || {});

  const VALID_TYPES = ["idea", "conocimiento", "investigacion", "proyecto"];

  function cleanNote(raw) {
    if (!raw || typeof raw !== "object") return null;
    const title = String(raw.title || "").trim().slice(0, 120);
    const content = String(raw.content || "").trim();
    if (!title || !content) return null;
    const now = Date.now();
    const createdAt = Number.isFinite(raw.createdAt) ? raw.createdAt : now;
    const updatedAt = Number.isFinite(raw.updatedAt) ? raw.updatedAt : createdAt;
    const tags = Array.isArray(raw.tags)
      ? [...new Set(raw.tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean))]
      : [];
    return {
      id: typeof raw.id === "string" && raw.id ? raw.id : SB.uid(),
      title,
      content,
      type: VALID_TYPES.includes(raw.type) ? raw.type : "conocimiento",
      tags,
      pinned: Boolean(raw.pinned),
      createdAt,
      updatedAt,
    };
  }

  function buildBackup() {
    return {
      app: "SecondBrain",
      version: 1,
      exportedAt: new Date().toISOString(),
      notes: SB.getNotes(),
    };
  }

  function exportBackup() {
    const data = JSON.stringify(buildBackup(), null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const d = new Date();
    const stamp =
      d.getFullYear() +
      "-" +
      String(d.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(d.getDate()).padStart(2, "0");
    const a = document.createElement("a");
    a.href = url;
    a.download = "secondbrain-" + stamp + ".json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return SB.getNotes().length;
  }

  function parseBackup(text) {
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch (e) {
      return { error: "El archivo no es un JSON válido." };
    }
    const rawNotes = Array.isArray(parsed)
      ? parsed
      : parsed && Array.isArray(parsed.notes)
        ? parsed.notes
        : null;
    if (!rawNotes) return { error: "El archivo no tiene una lista de notas." };
    const notes = rawNotes.map(cleanNote).filter(Boolean);
    if (!notes.length) return { error: "El archivo no tiene notas válidas." };
    return { notes };
  }

  // Une las notas importadas con las actuales: las que ya existen se
  // actualizan solo si la copia es más reciente; las demás se añaden.
  function mergeNotes(current, incoming) {
    const out = current.slice();
    const byId = new Map(out.map((n, i) => [n.id, i]));
    let added = 0;
    let updated = 0;
    for (const inc of incoming) {
      if (byId.has(inc.id)) {
        const i = byId.get(inc.id);
        if ((inc.updatedAt || 0) > (out[i].updatedAt || 0)) {
          out[i] = inc;
          updated++;
        }
      } else {
        const copy = { ...inc, tags: [...inc.tags] };
        if (byId.has(copy.id)) copy.id = SB.uid();
        byId.set(copy.id, out.length);
        out.push(copy);
        added++;
      }
    }
    return { notes: out, added, updated };
  }

  SB.cleanNote = cleanNote;
  SB.buildBackup = buildBackup;
  SB.exportBackup = exportBackup;
  SB.parseBackup = parseBackup;
  SB.mergeNotes = mergeNotes;
})();
