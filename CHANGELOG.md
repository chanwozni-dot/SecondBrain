# Registro de cambios

Todos los cambios importantes de SecondBrain se anotan en este archivo.
El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/).
Las versiones usan [Versionado Semántico](https://semver.org/lang/es/).

## [1.1.0] - 2026-12-30

### Añadido

- Notas fijadas: botón 📌 en cada nota y en el editor, vista «Fijadas»
  y prioridad para las fijadas al ordenar.
- Copia de seguridad: exportar todas las notas a un archivo JSON e
  importar una copia sin perder las notas actuales.
- Atajos de teclado: Ctrl+K o / para buscar, N para nueva nota,
  Ctrl+Enter para guardar y Esc para cerrar.
- Contador de palabras y caracteres en el editor.
- Módulo `js/backup.js` para exportar, validar e importar copias.

### Cambiado

- Se quitaron las reglas CSS sin uso de la antigua función de IA.
- La verificación revisa el nuevo módulo `js/backup.js`.

## [1.0.1] - 2026-12-30

### Cambiado

- El código se dividió en módulos dentro de `js/`: datos, utilidades,
  almacenamiento, búsqueda, relaciones, vistas y eventos.
- `index.html` ahora carga los módulos en orden.
- La verificación revisa todos los módulos y su orden de carga.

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
