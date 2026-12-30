# SecondBrain 🧠

**Organizador de todo:** guarda y ordena tus conocimientos, ideas, investigaciones y proyectos en una memoria consultable.

Aplicación web que guarda tus notas en tu propio navegador y las organiza por tipo, etiquetas y temas en común. No necesita servidor, cuenta, clave de API ni inteligencia artificial.

## Qué hace

- **Guarda notas** de cuatro tipos: 💡 Idea, 📚 Conocimiento, 🔬 Investigación y 🚀 Proyecto.
- **Busca en tus notas:** escribe una o varias palabras y la app ordena los resultados por relevancia y resalta las coincidencias.
- **Etiquetas y filtros:** navega por tipo o por etiqueta desde la barra lateral.
- **Notas relacionadas:** muestra qué notas comparten temas y enlaza unas con otras.
- **Datos locales:** todo se guarda en `localStorage`. Tu información no sale del navegador.

## Cómo usarlo

1. Abre `index.html` en cualquier navegador moderno.
   También puedes servirlo localmente:
   ```bash
   python3 -m http.server 3000
   ```
   y entrar a `http://localhost:3000`.
2. Pulsa «＋ Nueva nota», escribe tu idea y guarda.
3. Usa la barra de búsqueda para encontrar notas.
4. Mira «🔗 Relacionadas» para descubrir relaciones entre tus notas.

La app arranca con 5 notas de ejemplo. Puedes editarlas o borrarlas y crear las tuyas.

## Cómo funciona la búsqueda

- **Búsqueda:** tokeniza el texto, quita palabras vacías (español e inglés), pondera las palabras por frecuencia e importancia (TF-IDF), busca prefijos y frases exactas, y ordena los resultados.
- **Relacionadas:** compara el texto y las etiquetas de cada nota y muestra las parejas con más temas en común.

## Estructura

```
index.html                 Interfaz: barra lateral, búsqueda, notas y editor
styles.css                 Tema oscuro adaptable a móvil
js/data.js                 Tipos de nota, clave de guardado y notas de ejemplo
js/utils.js                Texto seguro, palabras, fechas e identificadores
js/store.js                Guardado en localStorage y estado de la interfaz
js/search.js               Búsqueda por relevancia y resaltado
js/relations.js            Cálculo de notas relacionadas
js/views.js                Dibujo de la barra lateral, las notas y las relaciones
js/main.js                 Editor de notas, eventos e inicio de la app
package.json               Nombre, versión y órdenes del proyecto
scripts/verify.mjs         Verificación automática del proyecto
.github/workflows/ci.yml   Revisión automática en GitHub Actions
docs/ARQUITECTURA.md       Cómo está hecho el proyecto por dentro
CONTRIBUTING.md            Guía para contribuir
CHANGELOG.md               Historial de versiones
LICENSE                    Licencia MIT
```

## Verificación

El proyecto no tiene dependencias externas. Para revisarlo antes de enviar cambios:

```bash
npm test
```

La revisión comprueba que existan los archivos necesarios, que cada módulo de `js/` tenga sintaxis válida, que el HTML cargue los módulos en orden, que use archivos e ids reales y que no vuelvan las funciones de IA.

## Más documentación

- [Arquitectura](docs/ARQUITECTURA.md): cómo funciona la app por dentro.
- [Cómo contribuir](CONTRIBUTING.md): reglas y pasos para enviar cambios.
- [Registro de cambios](CHANGELOG.md): qué cambió en cada versión.

## Licencia

MIT. Consulta [LICENSE](LICENSE).

## Límites

- Los datos viven en este navegador. Si borras los datos del sitio, se pierden. Para respaldarlos, copia el contenido de `localStorage` (clave `secondbrain.notes.v1`).
- No usa inteligencia artificial: solo ordena y busca el texto que tú escribes.
