# Registro de cambios

Todos los cambios importantes de SecondBrain se anotan en este archivo.
El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/).
Las versiones usan [Versionado Semántico](https://semver.org/lang/es/).

## [1.0.0] - 2026-12-30

### Añadido

- Notas de cuatro tipos: Idea, Conocimiento, Investigación y Proyecto.
- Búsqueda por relevancia con TF-IDF, prefijos, frases exactas y resaltado.
- Filtros por tipo y por etiqueta desde la barra lateral.
- Vista «Relacionadas» que compara notas por temas en común.
- Guardado local en `localStorage` (clave `secondbrain.notes.v1`).
- Notas de ejemplo para empezar.
- Verificación del proyecto con `npm test`.
- Integración continua en GitHub Actions.

### Cambiado

- Interfaz en español, tema oscuro y diseño adaptable a móvil.
- Se quitaron todas las funciones de inteligencia artificial: la app solo ordena y busca el texto del usuario.
