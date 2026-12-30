# Cómo contribuir a SecondBrain

Gracias por querer mejorar el proyecto. Sigue estas reglas sencillas.

## Antes de empezar

- Abre un «issue» para contar qué problema o mejora quieres hacer.
- Espera comentarios antes de escribir mucho código, para no repetir trabajo.

## Reglas del proyecto

- La interfaz y los mensajes van en español.
- Sin inteligencia artificial, sin servidor y sin claves de API.
- Sin dependencias externas: HTML, CSS y JavaScript del navegador.
- Los datos del usuario se quedan en su navegador.

## Preparar el entorno

No hace falta instalar nada para usar la app: abre `index.html`.

Para servirla en local:

```bash
python3 -m http.server 3000
```

Para revisar el proyecto antes de enviar cambios:

```bash
npm test
```

## Enviar un cambio

1. Crea una rama nueva: `git checkout -b mi-cambio`.
2. Haz cambios pequeños y claros.
3. Pasa la verificación: `npm test`.
4. Abre un «pull request» que explique qué cambia y por qué.

## Estilo de código

- Dos espacios de sangría.
- Punto y coma al final de cada instrucción.
- Nombres de variables y funciones en inglés; textos visibles en español.
- Escapa siempre el texto del usuario antes de ponerlo en el HTML (`escapeHtml`).

## Seguridad

No subas datos personales, claves ni archivos `.env`.
Avisa en privado si encuentras un fallo de seguridad.
