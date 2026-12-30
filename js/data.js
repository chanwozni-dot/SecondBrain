(() => {
  "use strict";

  // ---------------------------------------------------------------
  // Datos fijos de SecondBrain: tipos de nota, clave de guardado
  // y notas de ejemplo.
  // ---------------------------------------------------------------

  const SB = (window.SB = window.SB || {});

  SB.TYPES = {
    idea: { label: "Idea", icon: "💡", color: "#fbbf24" },
    conocimiento: { label: "Conocimiento", icon: "📚", color: "#38bdf8" },
    investigacion: { label: "Investigación", icon: "🔬", color: "#a78bfa" },
    proyecto: { label: "Proyecto", icon: "🚀", color: "#34d399" },
  };

  SB.STORAGE_KEY = "secondbrain.notes.v1";
  SB.DAY = 86400000;

  const NOW = Date.now();
  const DAY = SB.DAY;

  SB.SEED = [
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
        "Objetivo: publicar la primera versión de SecondBrain. Plan: definir la búsqueda, probar con diez personas y abrir el repositorio en GitHub. Tareas: interfaz, guardado local, etiquetas y notas relacionadas. Meta: demo pública en tres semanas.",
      tags: ["producto", "lanzamiento"],
      createdAt: NOW - 2 * DAY,
      updatedAt: NOW - 1 * DAY,
    },
    {
      id: "seed-5",
      title: "Notas relacionadas por temas en común",
      type: "idea",
      content:
        "Si cada nota tiene etiquetas y texto, la app puede mostrar qué notas comparten temas y sugerir lecturas relacionadas. Todo funciona en el navegador, sin nube y sin cuenta.",
      tags: ["producto", "notas"],
      createdAt: NOW - 1 * DAY,
      updatedAt: NOW - 1 * DAY,
    },
  ];
})();
