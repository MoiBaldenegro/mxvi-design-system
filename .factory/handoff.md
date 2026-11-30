# Handoff del issue #15

Las doce páginas del catálogo web ya tienen ejemplos reutilizables sin conexión. El generador aplica una transformación común al Markdown descargable, los contextos de agentes y las seis pestañas de código. Los ejemplos usan rutas relativas a la página HTML, los símbolos del sprite del paquete y tres ilustraciones MIT. Los iframes de Pages siguen tomando los recursos históricos de los bloques fuente. Los cinco ZIP se regeneraron con las ilustraciones en `mxvi/assets/illustrations/` y excluyen `mxvi/assets/examples/`.

Pasaron `npm test` (24), `npm run test:catalog:browser` (12), `npm run typecheck` y `npm run docs:check`. La prueba de distribución verifica las rutas y los IDs SVG en las entradas del ZIP completo y del ZIP Web. Chromium verificó los recursos históricos y renderizó ejemplos desde una carpeta local con las solicitudes externas bloqueadas.

## Siguiente paso

La fábrica puede publicar los cambios del issue #15. En la siguiente ejecución de Pages, comprobar que los ZIP desplegados y las pestañas de Botones y Perfil sirven los recursos esperados. Sigue pendiente el contraste de compilación de VitePress que ya figura en el backlog. El estado general continúa en `productionReady: false`.
