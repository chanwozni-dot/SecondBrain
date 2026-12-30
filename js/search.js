(() => {
  "use strict";

  // ---------------------------------------------------------------
  // Búsqueda por relevancia: TF-IDF, prefijos, frases exactas,
  // resumen de la nota y resaltado de coincidencias.
  // ---------------------------------------------------------------

  const SB = (window.SB = window.SB || {});
  const { tokenize, countWord, normalize, escapeHtml, DAY } = SB;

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
    const notes = SB.getNotes();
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

  SB.searchNotes = searchNotes;
  SB.bestSnippet = bestSnippet;
})();
