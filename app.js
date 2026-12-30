(() => {
  "use strict";

  // ---------------------------------------------------------------
  // SecondBrain: memoria personal con búsqueda y organización locales.
  // No usa servidor ni claves: todo se guarda en el navegador.
  // ---------------------------------------------------------------

  const TYPES = {
    idea: { label: "Idea", icon: "💡", color: "#fbbf24" },
    conocimiento: { label: "Conocimiento", icon: "📚", color: "#38bdf8" },
    investigacion: { label: "Investigación", icon: "🔬", color: "#a78bfa" },
    proyecto: { label: "Proyecto", icon: "🚀", color: "#34d399" },
  };

  const STORAGE_KEY = "secondbrain.notes.v1";
  const NOW = Date.now();
  const DAY = 86400000;

  const SEED = [
    {
      id: "seed-1",
      title: "App para traducir conversaciones en tiempo real",
      type: "idea",
      content:
        "Una app que escucha una conversación y muestra la traducción al instante. Dos modos: hablar con otra persona y escuchar los auriculares para entender lo que dicen. Usa reconocimiento de voz del navegador y un traductor en la nube.",
      tags: ["producto", "voz", "traducción"],
      createdAt: NOW - 4 * DAY,
      updatedAt: NOW - 2 * DAY,
    },
    {
      id: "seed-2",
      title: "Cómo funciona la memoria a largo plazo",
      type: "conocimiento",
      content:
        "La memoria a largo plazo se consolida durante el sueño, sobre todo en la fase profunda. Repasar el material en intervalos espaciados mejora la retención. Dormir bien y asociar ideas con imágenes ayuda a recordar más y mejor.",
      tags: ["aprendizaje", "neurociencia"],
      createdAt: NOW - 6 * DAY,
      updatedAt: NOW - 6 * DAY,
    },
    {
      id: "seed-3",
      title: "Energía solar en viviendas urbanas",
      type: "investigacion",
      content:
        "Quiero investigar cuánta energía solar pueden generar los tejados de departamentos en ciudades. Hipótesis: la instalación comunitaria reduce costos. Necesito datos de radiación, costos de paneles y normativa local. Fuentes posibles: estudios municipales y comparativas de instaladores.",
      tags: ["energía", "sostenibilidad"],
      createdAt: NOW - 3 * DAY,
      updatedAt: NOW - 1 * DAY,
    },
    {
      id: "seed-4",
      title: "Lanzar SecondBrain este trimestre",
      type: "proyecto",
      content:
        "Objetivo: publicar la primera versión de SecondBrain. Plan: definir la búsqueda inteligente, probar con diez personas y abrir el repositorio en GitHub. Tareas: interfaz, guardado local, etiquetas automáticas y conexiones entre notas. Meta: demo pública en tres semanas.",
      tags: ["producto", "lanzamiento", "ia"],
      createdAt: NOW - 2 * DAY,
      updatedAt: NOW - 1 * DAY,
    },
    {
      id: "seed-5",
      title: "Notas con conexiones automáticas",
      type: "idea",
      content:
        "Si cada nota tiene etiquetas y texto, la app puede calcular qué tan parecidas son dos notas y sugerir conexiones. Al preguntar algo, buscaría las notas más relevantes y respondería con frases sacadas de ellas. Es una memoria consultable sin depender de la nube.",
      tags: ["producto", "ia", "notas"],
      createdAt: NOW - 1 * DAY,
      updatedAt: NOW - 1 * DAY,
    },
  ];

  // ---------- Utilidades ----------
  const $ = (id) => document.getElementById(id);

  const escapeHtml = (s) =>
    String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const normalize = (s) =>
    String(s)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

  const STOP = new Set(
    (
      "de la el en y a los las que un una por con para del al se su sus lo como mas pero si no me mi tu te es son fue ser estar esta este o u e " +
      "the a an and or of to in on for is are was it with as at by from that this be"
    ).split(" ")
  );

  function tokenize(s) {
    const out = [];
    const re = /[a-z0-9]+/g;
    let m;
    const text = normalize(s);
    while ((m = re.exec(text))) {
      const w = m[0];
      if (w.length > 1 && !STOP.has(w)) out.push(w);
    }
    return out;
  }

  function countWord(arr, w) {
    let c = 0;
    for (let i = 0; i < arr.length; i++) if (arr[i] === w) c++;
    return c;
  }

  function formatDate(ts) {
    try {
      return new Date(ts).toLocaleDateString("es-ES", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch (e) {
      return "";
    }
  }

  function uid() {
    return "n-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
  }

  // ---------- Estado y almacenamiento ----------
  let notes = [];

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      /* ignore */
    }
    return null;
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    } catch (e) {
      /* ignore */
    }
  }

  const stored = load();
  if (stored) {
    notes = stored;
  } else {
    notes = SEED.map((n) => ({ ...n, tags: [...n.tags] }));
    save();
  }

  const state = {
    type: "all",
    tag: null,
    query: "",
    mode: "notes", // 'notes' | 'connections'
  };

  // ---------- Búsqueda inteligente (TF-IDF + coincidencia) ----------
  function scoreNote(note, qTerms, qNorm, idf) {
    const title = tokenize(note.title);
    const tags = tokenize((note.tags || []).join(" "));
    const content = tokenize(note.content);

    let score = 0;
    const matched = new Set();

    for (const q of qTerms) {
      let s = 0;
      s += countWord(title, q) * 3;
      s += countWord(tags, q) * 4;
      s += countWord(content, q) * 1;

      if (s > 0) {
        score += s * idf(q);
        matched.add(q);
      } else if (q.length >= 4) {
        const prefix =
          title.some((w) => w.startsWith(q)) ||
          tags.some((w) => w.startsWith(q)) ||
          content.some((w) => w.startsWith(q));
        if (prefix) {
          score += 0.6 * idf(q);
          matched.add(q);
        }
      }
    }

    const hay = normalize(
      note.title + " " + (note.tags || []).join(" ") + " " + note.content
    );
    if (qNorm.length >= 4 && hay.includes(qNorm)) score += 6;

    // Ligero impulso a notas recientes.
    const ageDays = (Date.now() - (note.updatedAt || note.createdAt || 0)) / DAY;
    score *= 1 + Math.max(0, 0.15 - ageDays * 0.002);

    return { note, score, matched: [...matched] };
  }

  function searchNotes(query) {
    const qTerms = tokenize(query);
    if (!qTerms.length) return [];
    const N = notes.length;
    const docs = notes.map((n) => ({
      note: n,
      all: new Set([
        ...tokenize(n.title),
        ...tokenize((n.tags || []).join(" ")),
        ...tokenize(n.content),
      ]),
    }));
    const df = new Map();
    docs.forEach((d) =>
      d.all.forEach((w) => df.set(w, (df.get(w) || 0) + 1))
    );
    const idf = (w) => Math.log((N + 1) / ((df.get(w) || 0) + 0.5)) + 1;
    const qNorm = normalize(query).trim();

    return notes
      .map((n) => scoreNote(n, qTerms, qNorm, idf))
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score);
  }

  function bestSnippet(note, matched, highlight) {
    const sentences = String(note.content)
      .split(/(?<=[.!?])\s+|\n+/)
      .map((s) => s.trim())
      .filter(Boolean);

    let best = sentences[0] || note.content;
    let bestScore = -1;
    for (const s of sentences) {
      const toks = new Set(tokenize(s));
      let sc = 0;
      matched.forEach((m) => {
        if (toks.has(m)) sc += 2;
        else if (normalize(s).includes(m)) sc += 1;
      });
      if (sc > bestScore) {
        bestScore = sc;
        best = s;
      }
    }

    let out = best;
    if (out.length > 190) out = out.slice(0, 187).trimEnd() + "…";

    if (highlight && matched.length) {
      const pattern = matched
        .slice()
        .sort((a, b) => b.length - a.length)
        .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
        .join("|");
      if (pattern) {
        const re = new RegExp("(" + pattern + ")", "gi");
        // Normalizamos solo para encontrar; resaltamos palabras completas simples.
        const safe = escapeHtml(out);
        try {
          out = safe.replace(re, "<mark>$1</mark>");
        } catch (e) {
          out = safe;
        }
      }
    }
    return out;
  }

  function buildAnswer(query, results) {
    if (!results.length) {
      return (
        '<h3>✨ Respuesta de tu memoria</h3>' +
        "<p class=\"lede\">No encontré notas relacionadas con <strong>" +
        escapeHtml(query) +
        "</strong>. Prueba con otras palabras o crea una nota nueva.</p>"
      );
    }

    const top = results.slice(0, 3);
    let html =
      '<h3>✨ Respuesta de tu memoria</h3><p class="lede">Esto es lo más relevante que tienes sobre <strong>' +
      escapeHtml(query) +
      "</strong>:</p><ul>";

    for (const r of top) {
      const snippet = bestSnippet(r.note, r.matched, false);
      html +=
        "<li>" +
        escapeHtml(snippet) +
        '<span class="source">Fuente: <button type="button" data-open="' +
        escapeHtml(r.note.id) +
        '">' +
        escapeHtml(r.note.title) +
        "</button></span></li>";
    }
    html += "</ul>";
    return html;
  }

  // ---------- Organización automática (IA local) ----------
  function suggestMeta(text) {
    const toks = tokenize(text);
    const freq = new Map();
    toks.forEach((w) => {
      if (w.length < 4) return;
      freq.set(w, (freq.get(w) || 0) + 1);
    });
    const tags = [...freq.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 4)
      .map(([w]) => w);

    const lower = " " + normalize(text) + " ";
    const rules = {
      idea: ["idea", "ocurrencia", "podriamos", "imagina", "concepto", "brainstorm", "invento"],
      investigacion: ["investigar", "investigacion", "estudio", "hipotesis", "fuente", "fuentes", "datos", "encuesta", "analisis", "buscar"],
      proyecto: ["proyecto", "lanzar", "plan", "objetivo", "tarea", "tareas", "meta", "roadmap", "plazo", "publicar", "equipo"],
      conocimiento: ["aprender", "teoria", "definicion", "como funciona", "guia", "apunte", "resumen", "explica", "memoria", "principio"],
    };

    const scores = {};
    for (const [type, words] of Object.entries(rules)) {
      scores[type] = words.reduce(
        (acc, w) => acc + (lower.includes(" " + w + " ") || lower.includes(w) ? 1 : 0),
        0
      );
    }
    const best = Object.entries(scores).sort((a, b) => b[1] - a[1])[0];
    const type = best && best[1] > 0 ? best[0] : "conocimiento";
    return { type, tags };
  }

  // ---------- Conexiones entre notas ----------
  function computeConnections() {
    const docs = notes.map((n) => {
      const title = tokenize(n.title);
      const tags = tokenize((n.tags || []).join(" "));
      const content = tokenize(n.content);
      // Repetimos título y etiquetas para darles más peso.
      return { note: n, toks: [...title, ...title, ...tags, ...tags, ...content] };
    });
    if (docs.length < 2) return [];

    const N = docs.length;
    const df = new Map();
    docs.forEach((d) => {
      new Set(d.toks).forEach((w) => df.set(w, (df.get(w) || 0) + 1));
    });
    const idf = (w) => Math.log((N + 1) / ((df.get(w) || 0) + 0.5)) + 1;

    const vectors = docs.map((d) => {
      const tf = new Map();
      d.toks.forEach((w) => tf.set(w, (tf.get(w) || 0) + 1));
      const vec = new Map();
      let norm = 0;
      tf.forEach((c, w) => {
        const v = (1 + Math.log(c)) * idf(w);
        vec.set(w, v);
        norm += v * v;
      });
      norm = Math.sqrt(norm) || 1;
      return { note: d.note, vec, norm };
    });

    const pairs = [];
    for (let i = 0; i < vectors.length; i++) {
      for (let j = i + 1; j < vectors.length; j++) {
        const a = vectors[i];
        const b = vectors[j];
        let dot = 0;
        const shared = [];
        a.vec.forEach((v, w) => {
          if (b.vec.has(w)) {
            dot += v * b.vec.get(w);
            shared.push(w);
          }
        });
        const sim = dot / (a.norm * b.norm);
        if (sim > 0.04 && shared.length) {
          pairs.push({ a: a.note, b: b.note, sim, shared });
        }
      }
    }
    return pairs.sort((x, y) => y.sim - x.sim).slice(0, 8);
  }

  // ---------- Render ----------
  const navEl = $("nav");
  const tagListEl = $("tagList");
  const gridEl = $("notesGrid");
  const connEl = $("connections");
  const aiAnswerEl = $("aiAnswer");
  const viewTitleEl = $("viewTitle");
  const viewCountEl = $("viewCount");
  const searchEl = $("search");

  function renderSidebar() {
    const total = notes.length;
    const items = [
      { key: "all", icon: "🗂️", label: "Todas las notas", count: total },
      { key: "connections", icon: "🔗", label: "Conexiones", count: null },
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
          (it.key === state.type && state.mode === "notes" && !state.tag && !state.query);
        return (
          '<button type="button" class="nav-item' +
          (active ? " active" : "") +
          '" data-nav="' +
          it.key +
          '"><span class="nav-icon" aria-hidden="true">' +
          it.icon +
          '</span><span>' +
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
      : '<span class="ai-hint">Aún no hay etiquetas.</span>';
  }

  function noteCardHtml(n, matched, showHighlight) {
    const t = TYPES[n.type] || TYPES.conocimiento;
    const excerpt = bestSnippet(n, matched || [], showHighlight);
    const tagsHtml = (n.tags || [])
      .map((tag) => '<span class="note-tag">#' + escapeHtml(tag) + "</span>")
      .join("");
    return (
      '<article class="note-card" data-id="' +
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
      '</span><span class="note-date">' +
      formatDate(n.updatedAt || n.createdAt) +
      "</span></div>" +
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
      const results = searchNotes(state.query);
      list = results.map((r) => r.note);
      results.forEach((r) => matchedMap.set(r.note.id, r.matched));
      title = 'Resultados para "' + state.query + '"';
      showHighlight = true;
      aiAnswerEl.innerHTML = buildAnswer(state.query, results);
      aiAnswerEl.classList.toggle("hidden", !state.query.trim());
    } else {
      aiAnswerEl.classList.add("hidden");
      aiAnswerEl.innerHTML = "";
      list = notes;
      if (state.tag) {
        list = list.filter((n) => (n.tags || []).includes(state.tag));
        title = "Etiqueta: #" + state.tag;
      } else if (state.type !== "all") {
        const t = TYPES[state.type];
        list = list.filter((n) => n.type === state.type);
        title = t ? t.icon + " " + t.label : "Notas";
      } else {
        title = "Todas las notas";
      }
    }

    list = list.slice().sort(
      (a, b) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0)
    );

    viewTitleEl.textContent = title;
    viewCountEl.textContent =
      list.length === 1 ? "1 nota" : list.length + " notas";

    gridEl.classList.remove("hidden");
    connEl.classList.add("hidden");

    if (!list.length) {
      gridEl.innerHTML =
        '<div class="empty"><span class="big">🧠</span>' +
        (state.query
          ? "No encontré notas con esas palabras. Prueba con otras o crea una nota nueva."
          : "No hay notas aquí todavía. Crea tu primera nota para empezar a construir tu memoria.") +
        "</div>";
      return;
    }

    gridEl.innerHTML = list
      .map((n) => noteCardHtml(n, matchedMap.get(n.id), showHighlight))
      .join("");
  }

  function renderConnectionsView() {
    aiAnswerEl.classList.add("hidden");
    gridEl.classList.add("hidden");
    connEl.classList.remove("hidden");

    const pairs = computeConnections();
    viewTitleEl.textContent = "🔗 Conexiones entre notas";
    viewCountEl.textContent =
      pairs.length === 1 ? "1 conexión" : pairs.length + " conexiones";

    if (!pairs.length) {
      connEl.innerHTML =
        '<div class="empty"><span class="big">🔗</span>Necesitas al menos dos notas con temas en común para ver conexiones.</div>';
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
          '<div class="conn-meta">Similitud ' +
          pct +
          "% · Temas en común: " +
          (shared || "—") +
          "</div></div>"
        );
      })
      .join("");
  }

  function render() {
    renderSidebar();
    if (state.mode === "connections") renderConnectionsView();
    else renderNotesView();
  }

  // ---------- Modal de nota ----------
  const modal = $("modal");
  const modalTitle = $("modalTitle");
  const fTitle = $("fTitle");
  const fContent = $("fContent");
  const fTags = $("fTags");
  const typePicker = $("typePicker");
  const aiHint = $("aiHint");
  const deleteBtn = $("deleteNoteBtn");
  const form = $("noteForm");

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
    aiHint.textContent = "Sugiere tipo y etiquetas a partir del texto.";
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
        id: uid(),
        title,
        content,
        tags,
        type: editingType,
        createdAt: now,
        updatedAt: now,
      });
    }
    save();
    closeModal();
    render();
  });

  deleteBtn.addEventListener("click", () => {
    if (!editingId) return;
    const note = notes.find((n) => n.id === editingId);
    if (!note) return;
    if (!window.confirm('¿Eliminar la nota "' + note.title + '"?')) return;
    notes = notes.filter((n) => n.id !== editingId);
    save();
    closeModal();
    render();
  });

  $("aiSuggestBtn").addEventListener("click", () => {
    const text = (fTitle.value + " " + fContent.value).trim();
    if (!text) {
      aiHint.textContent = "Escribe un título o contenido primero.";
      return;
    }
    const suggestion = suggestMeta(text);
    editingType = suggestion.type;
    renderTypePicker();

    const existing = parseTags(fTags.value);
    const merged = [...existing];
    suggestion.tags.forEach((t) => {
      if (!merged.includes(t)) merged.push(t);
    });
    fTags.value = merged.join(", ");

    const typeLabel = TYPES[suggestion.type].label;
    aiHint.textContent =
      "Sugerencia aplicada: tipo " +
      typeLabel +
      (suggestion.tags.length
        ? " · etiquetas: " + suggestion.tags.map((t) => "#" + t).join(" ")
        : "") +
      ".";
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
    const note = notes.find((n) => n.id === id);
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
    render();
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
    render();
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
      render();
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

  // Botón "abrir" dentro de la respuesta IA y de conexiones.
  document.addEventListener("click", (e) => {
    const openBtn = e.target.closest("[data-open]");
    if (openBtn) {
      e.preventDefault();
      openById(openBtn.dataset.open);
    }
  });

  // ---------- Inicio ----------
  render();
})();
