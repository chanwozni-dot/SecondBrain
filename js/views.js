(() => {
  "use strict";

  // ---------------------------------------------------------------
  // Vistas: barra lateral, rejilla de notas y notas relacionadas.
  // ---------------------------------------------------------------

  const SB = (window.SB = window.SB || {});
  const { $, TYPES, escapeHtml, formatDate, state } = SB;

  const navEl = $("nav");
  const tagListEl = $("tagList");
  const gridEl = $("notesGrid");
  const connEl = $("connections");
  const viewTitleEl = $("viewTitle");
  const viewCountEl = $("viewCount");

  function renderSidebar() {
    const notes = SB.getNotes();
    const total = notes.length;
    const pinnedCount = notes.filter((n) => n.pinned).length;
    const items = [
      { key: "all", icon: "🗂️", label: "Todas las notas", count: total },
      { key: "pinned", icon: "📌", label: "Fijadas", count: pinnedCount },
      { key: "connections", icon: "🔗", label: "Relacionadas", count: null },
      ...Object.entries(TYPES).map(([key, t]) => ({
        key,
        icon: t.icon,
        label: t.label,
        count: notes.filter((n) => n.type === key).length,
      })),
    ];

    navEl.innerHTML = items
      .map((it) => {
        const active =
          (it.key === "connections" && state.mode === "connections") ||
          (it.key !== "connections" &&
            it.key === state.type &&
            state.mode === "notes" &&
            !state.tag &&
            !state.query);
        return (
          '<button type="button" class="nav-item' +
          (active ? " active" : "") +
          '" data-nav="' +
          it.key +
          '"><span class="nav-icon" aria-hidden="true">' +
          it.icon +
          "</span><span>" +
          it.label +
          "</span>" +
          (it.count !== null ? '<span class="nav-count">' + it.count + "</span>" : "") +
          "</button>"
        );
      })
      .join("");

    // Etiquetas
    const tagCounts = new Map();
    notes.forEach((n) =>
      (n.tags || []).forEach((t) => tagCounts.set(t, (tagCounts.get(t) || 0) + 1))
    );
    const tagEntries = [...tagCounts.entries()].sort(
      (a, b) => b[1] - a[1] || a[0].localeCompare(b[0])
    );
    tagListEl.innerHTML = tagEntries.length
      ? tagEntries
          .map(
            ([tag, c]) =>
              '<button type="button" class="tag-chip' +
              (state.tag === tag && state.mode === "notes" ? " active" : "") +
              '" data-tag="' +
              escapeHtml(tag) +
              '">' +
              escapeHtml(tag) +
              '<span class="n">' +
              c +
              "</span></button>"
          )
          .join("")
      : '<span class="hint">Aún no hay etiquetas.</span>';
  }

  function noteCardHtml(n, matched, showHighlight) {
    const t = TYPES[n.type] || TYPES.conocimiento;
    const excerpt = SB.bestSnippet(n, matched || [], showHighlight);
    const pinned = Boolean(n.pinned);
    const tagsHtml = (n.tags || [])
      .map((tag) => '<span class="note-tag">#' + escapeHtml(tag) + "</span>")
      .join("");
    return (
      '<article class="note-card' +
      (pinned ? " pinned" : "") +
      '" data-id="' +
      escapeHtml(n.id) +
      '" tabindex="0" role="button" aria-label="Abrir nota: ' +
      escapeHtml(n.title) +
      '">' +
      '<div class="note-top"><span class="badge" style="--c:' +
      t.color +
      '">' +
      t.icon +
      " " +
      t.label +
      '</span><span class="note-actions">' +
      '<button type="button" class="pin-btn' +
      (pinned ? " on" : "") +
      '" data-pin="' +
      escapeHtml(n.id) +
      '" aria-label="' +
      (pinned ? "Quitar de fijadas" : "Fijar nota") +
      '" title="' +
      (pinned ? "Quitar de fijadas" : "Fijar arriba") +
      '">📌</button>' +
      '<span class="note-date">' +
      formatDate(n.updatedAt || n.createdAt) +
      "</span></span></div>" +
      "<h3>" +
      escapeHtml(n.title) +
      "</h3>" +
      '<p class="note-excerpt">' +
      excerpt +
      "</p>" +
      (tagsHtml ? '<div class="note-tags">' + tagsHtml + "</div>" : "") +
      "</article>"
    );
  }

  function renderNotesView() {
    let list;
    let title;
    let matchedMap = new Map();
    let showHighlight = false;

    if (state.query) {
      const results = SB.searchNotes(state.query);
      list = results.map((r) => r.note);
      results.forEach((r) => matchedMap.set(r.note.id, r.matched));
      title = 'Resultados para "' + state.query + '"';
      showHighlight = true;
    } else {
      list = SB.getNotes();
      if (state.tag) {
        list = list.filter((n) => (n.tags || []).includes(state.tag));
        title = "Etiqueta: #" + state.tag;
      } else if (state.type === "pinned") {
        list = list.filter((n) => n.pinned);
        title = "📌 Notas fijadas";
      } else if (state.type !== "all") {
        const t = TYPES[state.type];
        list = list.filter((n) => n.type === state.type);
        title = t ? t.icon + " " + t.label : "Notas";
      } else {
        title = "Todas las notas";
      }
    }

    list = list.slice().sort((a, b) => {
      if (!state.query) {
        const pa = a.pinned ? 1 : 0;
        const pb = b.pinned ? 1 : 0;
        if (pa !== pb) return pb - pa;
      }
      return (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0);
    });

    viewTitleEl.textContent = title;
    viewCountEl.textContent =
      list.length === 1 ? "1 nota" : list.length + " notas";

    gridEl.classList.remove("hidden");
    connEl.classList.add("hidden");

    if (!list.length) {
      let message =
        "No hay notas aquí todavía. Crea tu primera nota para empezar a organizar todo.";
      if (state.query) {
        message =
          "No encontré notas con esas palabras. Prueba con otras o crea una nota nueva.";
      } else if (state.type === "pinned") {
        message =
          "No tienes notas fijadas. Pulsa 📌 en una nota para fijarla arriba.";
      }
      gridEl.innerHTML = '<div class="empty"><span class="big">🗂️</span>' + message + "</div>";
      return;
    }

    gridEl.innerHTML = list
      .map((n) => noteCardHtml(n, matchedMap.get(n.id), showHighlight))
      .join("");
  }

  function renderConnectionsView() {
    gridEl.classList.add("hidden");
    connEl.classList.remove("hidden");

    const pairs = SB.computeConnections();
    viewTitleEl.textContent = "🔗 Notas relacionadas";
    viewCountEl.textContent =
      pairs.length === 1 ? "1 relación" : pairs.length + " relaciones";

    if (!pairs.length) {
      connEl.innerHTML =
        '<div class="empty"><span class="big">🔗</span>Necesitas al menos dos notas con temas en común para ver relaciones.</div>';
      return;
    }

    connEl.innerHTML = pairs
      .map((p) => {
        const pct = Math.min(99, Math.round(p.sim * 100));
        const shared = p.shared
          .slice(0, 6)
          .map((w) => '<span class="note-tag">#' + escapeHtml(w) + "</span>")
          .join(" ");
        return (
          '<div class="conn-card">' +
          '<div class="conn-title"><button type="button" class="link-note" data-open="' +
          escapeHtml(p.a.id) +
          '">' +
          escapeHtml(p.a.title) +
          '</button><span class="conn-arrow">↔</span><button type="button" class="link-note" data-open="' +
          escapeHtml(p.b.id) +
          '">' +
          escapeHtml(p.b.title) +
          "</button></div>" +
          '<div class="conn-bar"><span style="width:' +
          pct +
          '%"></span></div>' +
          '<div class="conn-meta">Temas en común: ' +
          (shared || "—") +
          " · Parecido " +
          pct +
          "%</div></div>"
        );
      })
      .join("");
  }

  function render() {
    renderSidebar();
    if (state.mode === "connections") renderConnectionsView();
    else renderNotesView();
  }

  SB.render = render;
})();
