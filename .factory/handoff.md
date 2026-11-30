# Handoff del issue #12

El selector de lenguajes de las vistas previas del catálogo web muestra un contorno interior de 2 px con `--color-accent` en la etiqueta del radio con `:focus-visible`. El desplazamiento de −4 px reutiliza el patrón de foco de MXVI para contenedores con recorte y deja el subrayado de selección separado del contorno.

La regresión de Botones se ejecuta en Chromium con el renderizador y el cliente de grupos de VitePress, los estilos locales y un marcador para la vista previa. Verifica Tab, el traslado del foco a React y su panel con `export function Example`, la salida con Tab y el retorno a HTML con clic. Antes del cambio de CSS, la prueba falló al comprobar el contorno.

Terminaron con código 0 `npm run test:catalog:browser` (10 pruebas), `npm run test:trace:browser` (4), `npm run docs:check` (40 documentos), `npm test` (24) y `npm run typecheck`. Para Chromium se usó `PLAYWRIGHT_BROWSERS_PATH=0` con el instalador existente. La regresión usa una página aislada del catálogo.

## Siguiente paso

La fábrica puede publicar los cambios del issue #12. El contraste de compilación de VitePress en Windows estándar y Ubuntu sigue en el plan de #7.
