(() => {
  "use strict";

  // ---------------------------------------------------------------
  // Editor de notas (modal), eventos de la interfaz e inicio.
  // ---------------------------------------------------------------

  const SB = (window.SB = window.SB || {});
  const { $, TYPES, state, escapeHtml } = SB;

  const modal = $("modal");
  const modalTitle = $("modalTitle");
  const fTitle = $("fTitle");
  const fContent = $("fContent");
  const fTags = $("fTags");
  const typePicker = $("typePicker");
  const deleteBtn = $("deleteNoteBtn");
  const form = $("noteForm");
  const navEl = $("nav");
  const tagListEl = $("tagList");
  const gridEl = $("notesGrid");
  const searchEl = $("search");

  let editingId = null;
  let editingType = "conocimiento";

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

  typePicker.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-type]");
    if (!btn) return;
    editingType = btn.dataset.type;
    renderTypePicker();
  });

  function openModal(note) {
    editingId = note ? note.id : null;
    modalTitle.textContent = note ? "Editar nota" : "Nueva nota";
    fTitle.value = note ? note.title : "";
    fContent.value = note ? note.content : "";
    fTags.value = note ? (note.tags || []).join(", ") : "";
    editingType = note ? note.type : "conocimiento";
    renderTypePicker();
    deleteBtn.classList.toggle("hidden", !note);
    modal.classList.remove("hidden");
    fTitle.focus();
  }

  function closeModal() {
    modal.classList.add("hidden");
    editingId = null;
    form.reset();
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
        note.updatedAt = now;
      }
    } else {
      notes.push({
        id: SB.uid(),
        title,
        content,
        tags,
        type: editingType,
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
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.classList.contains("hidden")) closeModal();
  });

  // ---------- Eventos principales ----------
  function openById(id) {
    const note = SB.getNotes().find((n) => n.id === id);
    if (note) openModal(note);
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
    const card = e.target.closest(".note-card");
    if (card) openById(card.dataset.id);
  });
  gridEl.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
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
  void escapeHtml;
  SB.render();
})();
