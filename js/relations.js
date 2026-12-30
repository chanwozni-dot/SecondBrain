(() => {
  "use strict";

  // ---------------------------------------------------------------
  // Notas relacionadas: compara cada pareja de notas por los temas
  // en común (similitud del coseno con pesos TF-IDF).
  // ---------------------------------------------------------------

  const SB = (window.SB = window.SB || {});
  const { tokenize } = SB;

  function computeConnections() {
    const notes = SB.getNotes();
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

  SB.computeConnections = computeConnections;
})();
