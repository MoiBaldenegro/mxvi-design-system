# Memoria de mxvi-design-system

Decisiones, convenciones y aprendizajes que cualquier agente futuro debe conocer.
Agrega entradas cortas y fechadas; no borres las de otros salvo que ya no sean ciertas.

- 2026-11-29 — MXVI Terminal es una plataforma oficial. Sus reglas independientes del framework están en `docs/platforms/terminal/`. El tema ANSI y el renderizador de celdas viven en `terminal/`; `scripts/prepare-docs.mjs` usa ese renderizador para la vista previa y distribuye el monitor con el ZIP Terminal.
- 2026-11-29 — Las extensiones de producto como la traza se publican en `mxvi/extensions/` y se incluyen en el bundle `mxvi.css`. El manifiesto de moisesbaldenegro.com verifica el núcleo `base.css`, `components.css` y `components/`, con LF incluso en clones Windows.
- 2026-11-29 — Los Markdown bajo `docs/public/` se publican como assets crudos. Se excluyen de la compilación de páginas VitePress; edita los archivos canónicos y regenera con `npm run docs:prepare`.
