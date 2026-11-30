# Memoria de mxvi-design-system

Decisiones, convenciones y aprendizajes que cualquier agente futuro debe conocer.
Agrega entradas cortas y fechadas; no borres las de otros salvo que ya no sean ciertas.

- 2026-11-29 — MXVI Terminal es una plataforma oficial. Sus reglas independientes del framework están en `docs/platforms/terminal/`. El tema ANSI y el renderizador de celdas viven en `terminal/`; `scripts/prepare-docs.mjs` usa ese renderizador para la vista previa y distribuye el monitor con el ZIP Terminal.
- 2026-11-29 — Las extensiones de producto como la traza se publican en `mxvi/extensions/` y se incluyen en el bundle `mxvi.css`. El manifiesto de moisesbaldenegro.com verifica el núcleo `base.css`, `components.css` y `components/`, con LF incluso en clones Windows.
- 2026-11-29 — Los Markdown bajo `docs/public/` se publican como assets crudos. Se excluyen de la compilación de páginas VitePress; edita los archivos canónicos y regenera con `npm run docs:prepare`.
- 2026-11-29 — La traza web usa cinco registros de la ejecución pública de GitLab CI #3129833058. `node scripts/trace-ci-example.mjs --write` reproduce el HTML desde la muestra local y `--refresh` usa el listado público paginado de jobs. El endpoint de job individual requiere autenticación.
- 2026-11-29 — La escala de la traza depende de que el eje y todas las filas tengan columnas iguales. Una columna de duración con ancho intrínseco desplaza las barras según el texto de cada fila. `npm run test:trace:browser` comprueba la alineación y la interacción en Chromium.
- 2026-11-29 — En Windows, `tokens:check` devuelve 0 incluso con una ruta inexistente porque la guarda de la CLI compara una URL con una ruta sin convertir. La comparación directa con `parseTokens` y `compareTokens` verificó 67 tokens del sitio sin diferencias.
- 2026-11-29 — El issue #4 dejó arquitectura y backlog. A falta de `docs/vision.md`, usó README y portada como evidencia del alcance del producto y dejó pendiente la declaración de producción.
- 2026-11-29 — El issue #5 corrigió el falso positivo de `tokens:check` con `pathToFileURL(process.argv[1])`. Las pruebas de subproceso usan hojas locales y corren en `npm test` y en la matriz Windows/Linux de `tokens-sync.yml`.
- 2026-11-29 — El issue #6 define el MVP y su checklist en `docs/vision.md`. MXVI v1.1 identifica el sistema de diseño, mientras `package.json` versiona el proyecto privado de documentación. `docs:check` exige la visión y `docs:prepare` la incorpora al índice, al consolidado, al Markdown crudo y al ZIP completo.
