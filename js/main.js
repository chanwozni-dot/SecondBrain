(() => {
  "use strict";

  // ---------------------------------------------------------------
  // Editor de notas (modal), copia de seguridad, atajos de teclado,
  // eventos de la interfaz e inicio.
  // ---------------------------------------------------------------

  const SB = (window.SB = window.SB || {});
  const { $, TYPES, state } = SB;

  const modal = $("modal");
  const modalTitle = $("modalTitle");
  const fTitle = $("fTitle");
  const fContent = $("fContent");
  const fTags = $("fTags");
  const typePicker = $("typePicker");
  const pinToggle = $("pinToggle");
  const wordCount = $("wordCount");
  const deleteBtn = $("deleteNoteBtn");
  const form = $("noteForm");
  const navEl = $("nav");
  const tagListEl = $("tagList");
  const gridEl = $("notesGrid");
  const searchEl = $("search");
  const exportBtn = $("exportBtn");
  const importBtn = $("importBtn");
  const importFile = $("importFile");
  const backupStatus = $("backupStatus");

  let editingId = null;
  let editingType = "conocimiento";
  let editingPinned = false;
  let statusTimer = null;

  function renderTypePicker() {
    typePicker.innerHTML = Object.entries(TYPES)
      .map(([key, t]) => {
        const sel = key === editingType;
        return (
          '<button type="button" class="type-opt' +
          (sel ? " selected" : "") +
          '" data-type="' +
          key +
          '" style="--c:' +
          t.color +
          '" aria-pressed="' +
          sel +
          '">' +
          t.icon +
          " " +
          t.label +
          "</button>"
        );
      })
      .join("");
  }

  function renderPinToggle() {
    pinToggle.setAttribute("aria-pressed", String(editingPinned));
    pinToggle.textContent = editingPinned ? "📌 Fijada" : "📌 Fijar nota";
  }

  function updateWordCount() {
    const raw = fContent.value;
    const trimmed = raw.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    wordCount.textContent =
      (words === 1 ? "1 palabra" : words + " palabras") +
      " · " +
      (raw.length === 1 ? "1 carácter" : raw.length + " caracteres");
  }

  typePicker.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-type]");
    if (!btn) return;
    editingType = btn.dataset.type;
    renderTypePicker();
  });

  pinToggle.addEventListener("click", () => {
    editingPinned = !editingPinned;
    renderPinToggle();
  });

  fContent.addEventListener("input", updateWordCount);

  function openModal(note) {
    editingId = note ? note.id : null;
    modalTitle.textContent = note ? "Editar nota" : "Nueva nota";
    fTitle.value = note ? note.title : "";
    fContent.value = note ? note.content : "";
    fTags.value = note ? (note.tags || []).join(", ") : "";
    editingType = note ? note.type : "conocimiento";
    editingPinned = Boolean(note && note.pinned);
    renderTypePicker();
    renderPinToggle();
    updateWordCount();
    deleteBtn.classList.toggle("hidden", !note);
    modal.classList.remove("hidden");
    fTitle.focus();
  }

  function closeModal() {
    modal.classList.add("hidden");
    editingId = null;
    form.reset();
    editingPinned = false;
    renderPinToggle();
    updateWordCount();
  }

  function parseTags(raw) {
    const seen = new Set();
    const out = [];
    String(raw)
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean)
      .forEach((t) => {
        if (!seen.has(t)) {
          seen.add(t);
          out.push(t);
        }
      });
    return out;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = fTitle.value.trim();
    const content = fContent.value.trim();
    if (!title || !content) {
      if (!title) fTitle.focus();
      else fContent.focus();
      return;
    }
    const tags = parseTags(fTags.value);
    const now = Date.now();
    const notes = SB.getNotes();

    if (editingId) {
      const note = notes.find((n) => n.id === editingId);
      if (note) {
        note.title = title;
        note.content = content;
        note.tags = tags;
        note.type = editingType;
        note.pinned = editingPinned;
        note.updatedAt = now;
      }
    } else {
      notes.push({
        id: SB.uid(),
        title,
        content,
        tags,
        type: editingType,
        pinned: editingPinned,
        createdAt: now,
        updatedAt: now,
      });
    }
    SB.saveNotes();
    closeModal();
    SB.render();
  });

  deleteBtn.addEventListener("click", () => {
    if (!editingId) return;
    const notes = SB.getNotes();
    const note = notes.find((n) => n.id === editingId);
    if (!note) return;
    if (!window.confirm('¿Eliminar la nota "' + note.title + '"?')) return;
    SB.setNotes(notes.filter((n) => n.id !== editingId));
    closeModal();
    SB.render();
  });

  // Cerrar modal
  modal.addEventListener("click", (e) => {
    if (e.target.closest("[data-close]")) closeModal();
  });

  // ---------- Copia de seguridad ----------
  function setStatus(text) {
    backupStatus.textContent = text;
    clearTimeout(statusTimer);
    statusTimer = setTimeout(() => {
      backupStatus.textContent = "";
    }, 6000);
  }

  exportBtn.addEventListener("click", () => {
    try {
      const count = SB.exportBackup();
      setStatus("Copia exportada: " + (count === 1 ? "1 nota." : count + " notas."));
    } catch (e) {
      setStatus("No se pudo exportar la copia.");
    }
  });

  importBtn.addEventListener("click", () => importFile.click());

  importFile.addEventListener("change", () => {
    const file = importFile.files && importFile.files[0];
    importFile.value = "";
    if (!file) return;
    file
      .text()
      .then((text) => {
        const parsed = SB.parseBackup(text);
        if (parsed.error) {
          setStatus("Error: " + parsed.error);
          return;
        }
        const merged = SB.mergeNotes(SB.getNotes(), parsed.notes);
        SB.setNotes(merged.notes);
        SB.render();
        setStatus(
          "Importadas: " +
            merged.added +
            (merged.added === 1 ? " nueva" : " nuevas") +
            ", " +
            merged.updated +
            (merged.updated === 1 ? " actualizada." : " actualizadas.")
        );
      })
      .catch(() => setStatus("No se pudo leer el archivo."));
  });

  // ---------- Atajos de teclado ----------
  document.addEventListener("keydown", (e) => {
    const mod = e.ctrlKey || e.metaKey;
    const modalOpen = !modal.classList.contains("hidden");

    if (e.key === "Escape" && modalOpen) {
      closeModal();
      return;
    }

    if (mod && e.key.toLowerCase() === "k") {
      e.preventDefault();
      searchEl.focus();
      searchEl.select();
      return;
    }

    if (modalOpen) {
      if (mod && e.key === "Enter") {
        e.preventDefault();
        if (typeof form.requestSubmit === "function") form.requestSubmit();
        else form.dispatchEvent(new Event("submit", { cancelable: true }));
      }
      return;
    }

    const target = e.target;
    const tag = (target && target.tagName) || "";
    const typing =
      /^(INPUT|TEXTAREA|SELECT)$/.test(tag) ||
      Boolean(target && target.isContentEditable);
    if (typing || mod || e.altKey) return;

    if (e.key === "n" || e.key === "N") {
      e.preventDefault();
      openModal(null);
    } else if (e.key === "/") {
      e.preventDefault();
      searchEl.focus();
    }
  });

  // ---------- Eventos principales ----------
  function openById(id) {
    const note = SB.getNotes().find((n) => n.id === id);
    if (note) openModal(note);
  }

  function togglePin(id) {
    const note = SB.getNotes().find((n) => n.id === id);
    if (!note) return;
    note.pinned = !note.pinned;
    SB.saveNotes();
    SB.render();
  }

  $("newNoteBtn").addEventListener("click", () => openModal(null));
  $("newNoteBtnTop").addEventListener("click", () => openModal(null));

  navEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-nav]");
    if (!btn) return;
    const key = btn.dataset.nav;
    state.tag = null;
    state.query = "";
    searchEl.value = "";
    if (key === "connections") {
      state.mode = "connections";
    } else {
      state.mode = "notes";
      state.type = key;
    }
    SB.render();
  });

  tagListEl.addEventListener("click", (e) => {
    const chip = e.target.closest("[data-tag]");
    if (!chip) return;
    const tag = chip.dataset.tag;
    state.mode = "notes";
    state.type = "all";
    state.query = "";
    searchEl.value = "";
    state.tag = state.tag === tag ? null : tag;
    SB.render();
  });

  let searchTimer = null;
  searchEl.addEventListener("input", () => {
    const value = searchEl.value;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      state.query = value.trim();
      if (state.query) {
        state.mode = "notes";
        state.type = "all";
        state.tag = null;
      }
      SB.render();
    }, 120);
  });

  gridEl.addEventListener("click", (e) => {
    const pinBtn = e.target.closest("[data-pin]");
    if (pinBtn) {
      e.stopPropagation();
      togglePin(pinBtn.dataset.pin);
      return;
    }
    const card = e.target.closest(".note-card");
    if (card) openById(card.dataset.id);
  });
  gridEl.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    if (e.target.closest("[data-pin]")) return;
    const card = e.target.closest(".note-card");
    if (card) {
      e.preventDefault();
      openById(card.dataset.id);
    }
  });

  // Botón "abrir" dentro de las notas relacionadas.
  document.addEventListener("click", (e) => {
    const openBtn = e.target.closest("[data-open]");
    if (openBtn) {
      e.preventDefault();
      openById(openBtn.dataset.open);
    }
  });

  // ---------- Inicio ----------
  SB.render();
})();
