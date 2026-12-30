# SDK Demo

Este proyecto proporciona un ejemplo de cómo tokenizar de manera segura los datos de tarjetas de crédito directamente desde el navegador web. Utilizando tecnologías modernas como Node.js, Express.js y Handlebars, junto con bibliotecas especializadas como FTCaptures, el código facilita la captura y validación de información sensible, asegurando que los datos del usuario sean protegidos adecuadamente antes de ser enviados al servidor.

## Requisitos Previos

Antes de comenzar, asegúrate de tener instalado:

- Node.js (22.23.5 o posterior)
- npm (10.7.0)


2. Instala las dependencias:
   ```bash
   npm install
   ```
3. Crea un archivo `.env` en la raíz del proyecto y configura las variables de entorno necesarias (consulte `.env.example`). El servidor no arranca si faltan `KEY` o `ENV`.

## Configuración

Asegúrate de configurar las variables de entorno en el archivo `.env` antes de ejecutar la aplicación.

| Variable   | Obligatoria | Descripción                                                                 |
|------------|-------------|-----------------------------------------------------------------------------|
| `KEY`      | Sí          | Clave pública del SDK de captura.                                           |
| `ENV`      | Sí          | Entorno del SDK (por ejemplo `sandbox` o `production`).                      |
| `PORT`     | No          | Puerto de escucha. Por defecto `3000`.                                      |
| `NODE_ENV` | No          | Con `production` la CSP añade `upgrade-insecure-requests`. Úsalo al desplegar detrás de HTTPS. |

## Seguridad

- Todas las respuestas llevan las cabeceras de [Helmet](https://helmetjs.github.io/) (CSP, HSTS, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`).
- La CSP no usa `unsafe-inline`: los scripts inline de la vista llevan un *nonce* generado por petición (`res.locals.nonce`). Si añades un `<script>` inline nuevo, inclúyele `nonce="{{nonce}}"`.
- Solo los orígenes del SDK pueden cargarse como iframe (`frame-src`) y la página no puede ser embebida por terceros (`frame-ancestors 'none'`).
- Los recursos de cdnjs y el SDK se cargan con *Subresource Integrity* (`integrity`). Si cambias de versión, actualiza también el hash.
- La página `/sdk` se sirve con `Cache-Control: no-store`.
- Revisa periódicamente las dependencias con `npm run audit`.

## Uso

Para iniciar la aplicación en modo desarrollo:
   ```bash
   node server.js
   ```
Acceder a la siguiente url

   ```
   http://localhost:3000/sdk
   ```