(() => {
  "use strict";

  // ---------------------------------------------------------------
  // Almacenamiento local de las notas (localStorage) y estado
  // de la interfaz.
  // ---------------------------------------------------------------

  const SB = (window.SB = window.SB || {});
  const KEY = SB.STORAGE_KEY;

  let notes = [];

  function loadNotes() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      /* ignore */
    }
    return null;
  }

  function saveNotes() {
    try {
      localStorage.setItem(KEY, JSON.stringify(notes));
    } catch (e) {
      /* ignore */
    }
  }

  function getNotes() {
    return notes;
  }

  function setNotes(list) {
    notes = list;
    saveNotes();
  }

  // Primera carga: usa lo guardado o crea las notas de ejemplo.
  const stored = loadNotes();
  if (stored) {
    notes = stored;
  } else {
    notes = SB.SEED.map((n) => ({ ...n, tags: [...n.tags] }));
    saveNotes();
  }

  SB.loadNotes = loadNotes;
  SB.saveNotes = saveNotes;
  SB.getNotes = getNotes;
  SB.setNotes = setNotes;

  // Qué se está mostrando: tipo, etiqueta, búsqueda o relaciones.
  SB.state = {
    type: "all",
    tag: null,
    query: "",
    mode: "notes", // 'notes' | 'connections'
  };
})();
