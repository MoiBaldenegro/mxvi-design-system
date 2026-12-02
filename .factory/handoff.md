# Handoff del issue #18

La navegación web incluye Apariencia. El selector del catálogo aplica las cuatro paletas y Sistema a la documentación VitePress y a las vistas previas del catálogo. Los iframes usan la preferencia del documento principal y se actualizan sin reconstruir el contenido. Se ajustó el contraste de los CTA azules y del distintivo de verificación, y se usa el logo monocromo sobre la paleta invertida. Amplié la guía de integración con una página HTML completa, indicaciones para React y una lista de verificación. Regeneré los Markdown públicos y los cinco ZIP.

Pasaron 27 pruebas de Node y 18 de Chromium, incluidas las de persistencia, carga con base de Pages, cambio de esquema del SO, almacenamiento bloqueado y estado interactivo. También pasaron `docs:check`, `typecheck`, `tokens:check` y `site:check`. El build de Pages volvió a fallar en Windows con `Cannot read directory "../../../..": Acceso denegado` al cargar `docs/.vitepress/config.mts`. El fallo ya figura en el backlog. Resultado `done`, `productionReady: false`, sin nuevos issues.

## Siguiente paso

Ejecutar `npm run build` en el ejecutor Ubuntu de Pages con Node.js 22. En la salida publicada, entrar a Apariencia desde Botones, elegir Invertido, volver a Botones y comprobar que la documentación y las dos vistas previas conservan la paleta al recargar.
