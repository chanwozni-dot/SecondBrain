(() => {
  "use strict";

  // ---------------------------------------------------------------
  // Utilidades generales: acceso al DOM, texto seguro, palabras,
  // fechas e identificadores.
  // ---------------------------------------------------------------

  const SB = (window.SB = window.SB || {});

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

  SB.$ = $;
  SB.escapeHtml = escapeHtml;
  SB.normalize = normalize;
  SB.tokenize = tokenize;
  SB.countWord = countWord;
  SB.formatDate = formatDate;
  SB.uid = uid;
})();
