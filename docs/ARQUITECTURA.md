# Arquitectura de SecondBrain

SecondBrain es una aplicación web estática. No tiene servidor ni base de datos:
todo el código corre en el navegador y los datos se guardan en `localStorage`.

## Piezas

El código está dividido en módulos pequeños que comparten el espacio global
`window.SB`. Se cargan en este orden desde `index.html`:

```
index.html          Estructura de la página: barra lateral, búsqueda, notas y editor.
styles.css          Tema oscuro adaptable a móvil.
js/data.js          Tipos de nota, clave de guardado y notas de ejemplo.
js/utils.js         Acceso al DOM, texto seguro, palabras, fechas e identificadores.
js/store.js         Lectura y escritura en localStorage. Estado de la interfaz.
js/search.js        Búsqueda por relevancia (TF-IDF) y resaltado.
js/relations.js     Parecido entre notas (similitud del coseno).
js/views.js         Dibujo de la barra lateral, las notas y las relaciones.
js/main.js          Editor de notas, eventos de la interfaz e inicio.
scripts/            Verificación del proyecto.
docs/               Documentación para personas que mantienen el código.
```

Cada archivo envuelve su código en una función que se ejecuta al cargar
(`(() => { ... })()`) y solo expone lo necesario en `window.SB`.

## Flujo de la aplicación

1. `js/store.js` lee las notas de `localStorage` (clave `secondbrain.notes.v1`).
2. Si no hay notas guardadas, crea las cinco notas de ejemplo de `js/data.js`.
3. `js/main.js` conecta el editor y los botones, y llama a `SB.render()`.
4. `js/views.js` dibuja la barra lateral y la vista activa.
5. Cuando el usuario crea, edita o borra una nota, se guarda y se vuelve a dibujar.

## Módulos y qué exporta cada uno

| Archivo | Exporta en `window.SB` |
| --- | --- |
| `js/data.js` | `TYPES`, `STORAGE_KEY`, `DAY`, `SEED` |
| `js/utils.js` | `$`, `escapeHtml`, `normalize`, `tokenize`, `countWord`, `formatDate`, `uid` |
| `js/store.js` | `loadNotes`, `saveNotes`, `getNotes`, `setNotes`, `state` |
| `js/search.js` | `searchNotes`, `bestSnippet` |
| `js/relations.js` | `computeConnections` |
| `js/views.js` | `render` |
| `js/main.js` | Arranca la aplicación y registra los eventos |

## Datos

Cada nota es un objeto con estos campos:

| Campo       | Tipo     | Descripción                         |
| ----------- | -------- | ----------------------------------- |
| `id`        | texto    | Identificador único.                |
| `title`     | texto    | Título de la nota.                  |
| `content`   | texto    | Cuerpo de la nota.                  |
| `type`      | texto    | `idea`, `conocimiento`, `investigacion` o `proyecto`. |
| `tags`      | lista    | Etiquetas en minúsculas.            |
| `createdAt` | número   | Fecha de creación en milisegundos.  |
| `updatedAt` | número   | Fecha de la última edición.         |

## Búsqueda

- `tokenize()` pasa el texto a minúsculas, quita acentos, separa en palabras
  y descarta palabras vacías en español e inglés.
- `searchNotes()` calcula un peso TF-IDF para cada nota.
- El título pesa ×3, las etiquetas ×4 y el contenido ×1.
- También premia prefijos (desde 4 letras) y frases exactas.
- `bestSnippet()` elige la oración más útil y resalta las coincidencias
  con `<mark>`.

## Notas relacionadas

`computeConnections()` convierte cada nota en un vector de palabras con pesos
TF-IDF. Calcula el parecido (similitud del coseno) entre cada pareja de notas
y muestra las ocho parejas con más temas en común.

## Estados de la interfaz

- `state.type`: filtro por tipo (`all` o un tipo).
- `state.tag`: filtro por etiqueta.
- `state.query`: texto de búsqueda.
- `state.mode`: `notes` o `connections`.

## Límites conocidos

- Los datos solo viven en el navegador actual; no hay sincronización.
- No hay exportación ni importación desde la interfaz.
- La búsqueda y las relaciones se calculan en el navegador; con miles de
  notas pueden tardar más.
