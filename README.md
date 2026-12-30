# SecondBrain 🧠

**Segundo cerebro:** una IA que organiza tus conocimientos, ideas, investigaciones y proyectos en una memoria consultable.

Aplicación web que guarda tus notas en tu propio navegador y las organiza automáticamente con búsqueda inteligente, etiquetas sugeridas y conexiones entre notas. No necesita servidor, cuenta ni clave de API.

## Qué hace

- **Guarda notas** de cuatro tipos: 💡 Idea, 📚 Conocimiento, 🔬 Investigación y 🚀 Proyecto.
- **Pregunta a tu memoria:** escribe «¿qué sé sobre energía solar?» y la app busca en tus notas por relevancia, muestra la mejor frase de cada nota y cita la fuente.
- **Organiza con IA local:** el botón «✨ Analizar con IA» sugiere el tipo de nota y etiquetas a partir del texto.
- **Conexiones entre notas:** calcula qué notas son parecidas y muestra los temas en común.
- **Etiquetas y filtros:** navega por tipo o por etiqueta desde la barra lateral.
- **Datos locales:** todo se guarda en `localStorage`. Tu información no sale del navegador.

## Cómo usarlo

1. Abre `index.html` en cualquier navegador moderno.
   También puedes servirlo localmente:
   ```bash
   python3 -m http.server 3000
   ```
   y entrar a `http://localhost:3000`.
2. Pulsa «＋ Nueva nota», escribe tu idea y guarda.
3. Usa la barra de búsqueda para hacer preguntas sobre tus notas.
4. Mira «🔗 Conexiones» para descubrir relaciones entre tus notas.

La app arranca con 5 notas de ejemplo. Puedes editarlas o borrarlas y crear las tuyas.

## Cómo funciona la «IA»

Es una IA local, sin servicios externos:

- **Búsqueda:** tokeniza el texto, quita palabras vacías (español e inglés), pondera las palabras por frecuencia e importancia (TF-IDF), busca prefijos y frases exactas, y ordena los resultados.
- **Respuesta:** elige las frases de las notas mejor puntuadas y las muestra como respuesta con su fuente.
- **Clasificación y etiquetas:** reglas por palabras clave y palabras más frecuentes del texto.
- **Conexiones:** similitud coseno entre los vectores TF-IDF de cada nota.

## Estructura

```
index.html   Interfaz: barra lateral, búsqueda, notas y editor
styles.css   Tema oscuro adaptable a móvil
app.js       Almacenamiento, búsqueda, IA local y lógica de la interfaz
```

## Límites

- Los datos viven en este navegador. Si borras los datos del sitio, se pierden. Para respaldarlos, copia el contenido de `localStorage` (clave `secondbrain.notes.v1`).
- La IA local es rápida y privada, pero no es un modelo de lenguaje: responde con frases de tus notas, no inventa texto nuevo.
- Para respuestas generativas o búsqueda semántica real se puede conectar después un modelo con clave de API.
