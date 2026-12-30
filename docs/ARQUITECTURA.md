# Arquitectura de SecondBrain

SecondBrain es una aplicación web estática. No tiene servidor ni base de datos:
todo el código corre en el navegador y los datos se guardan en `localStorage`.

## Piezas

```
index.html   Estructura de la página: barra lateral, búsqueda, notas y editor.
styles.css   Tema oscuro adaptable a móvil.
app.js       Toda la lógica: almacenamiento, búsqueda, relaciones e interfaz.
scripts/     Verificación del proyecto.
docs/        Documentación para personas que mantienen el código.
```

## Flujo de la aplicación

1. Al cargar, `app.js` lee las notas de `localStorage` (clave `secondbrain.notes.v1`).
2. Si no hay notas guardadas, crea cinco notas de ejemplo y las guarda.
3. La función `render()` dibuja la barra lateral y la vista activa.
4. El usuario cambia de vista, busca, crea, edita o borra notas.
5. Cada cambio llama a `save()` y vuelve a dibujar.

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

## Capas de la interfaz

- `renderSidebar()` dibuja navegación y etiquetas.
- `renderNotesView()` dibuja la rejilla de notas.
- `renderConnectionsView()` dibuja la vista de relaciones.
- `render()` decide qué vista mostrar.
- El modal (`openModal`, `closeModal`) crea y edita notas.

## Límites conocidos

- Los datos solo viven en el navegador actual; no hay sincronización.
- No hay exportación ni importación desde la interfaz.
- La búsqueda y las relaciones se calculan en el navegador; con miles de
  notas pueden tardar más.
